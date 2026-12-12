import cookieParser from "cookie-parser";
import cors from "cors";
import crypto from "node:crypto";
import express, { type NextFunction, type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { createPaymentsRouter, type PaymentsRouterDependencies } from "./routes/payments";
import type { AppDatabase } from "./database";
import { calculateAvailableQuantity, retrySerializableTransaction } from "./inventory";

export type { AppDatabase } from "./database";

const giftSchema = z.object({
  nameEs: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  descriptionEs: z.string().trim().min(1).max(2000),
  descriptionEn: z.string().trim().min(1).max(2000),
  imageUrl: z.string().url().or(z.literal("/gifts.png")).default("/gifts.png"),
  price: z.number().int().positive(),
  currency: z.string().length(3).default("ARS"),
  category: z.string().trim().min(1).max(80),
  inventoryType: z.enum(["UNLIMITED", "LIMITED"]),
  initialQuantity: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
const siteContentSchema = z
  .record(
    z.string().regex(/^[a-z][a-zA-Z0-9_]{0,79}$/),
    z
      .object({
        es: z.string().trim().min(1).max(2000),
        en: z.string().trim().min(1).max(2000),
      })
      .strict(),
  )
  .refine((content) => Object.keys(content).length > 0 && Object.keys(content).length <= 80);

async function availableQuantity(
  db: AppDatabase,
  gift: { id: string; inventoryType: string; initialQuantity: number },
) {
  if (gift.inventoryType === "UNLIMITED") return null;
  const reserved = await db.inventoryReservation.aggregate({
    where: { giftId: gift.id, status: "RESERVED" },
    _sum: { quantity: true },
  });
  const purchased = await db.inventoryReservation.aggregate({
    where: { giftId: gift.id, status: "COMPLETED" },
    _sum: { quantity: true },
  });
  return calculateAvailableQuantity(
    gift.initialQuantity,
    reserved._sum.quantity || 0,
    purchased._sum.quantity || 0,
  );
}

function publicGift(gift: Prisma.GiftGetPayload<object>) {
  return {
    id: gift.id,
    names: { "es-AR": gift.nameEs, en: gift.nameEn },
    descriptions: { "es-AR": gift.descriptionEs, en: gift.descriptionEn },
    descriptionEs: gift.descriptionEs,
    descriptionEn: gift.descriptionEn,
    imageUrl: gift.imageUrl,
    price: gift.price,
    currency: gift.currency,
    category: gift.category,
    inventoryType: gift.inventoryType,
    initialQuantity: gift.initialQuantity,
    isActive: gift.isActive,
    isTestOnly: gift.isTestOnly,
    displayOrder: gift.displayOrder,
  };
}

export function createApp(db: AppDatabase, paymentDependencies: PaymentsRouterDependencies = {}) {
  const app = express();
  const isProduction = process.env.NODE_ENV === "production";
  const environmentGiftFilter = isProduction ? { isTestOnly: false } : {};
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

  app.use(helmet());
  if (Number.isInteger(trustProxyHops) && trustProxyHops > 0)
    app.set("trust proxy", trustProxyHops);
  app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:8443", credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  const sensitiveLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 });
  app.use("/api/admin", sensitiveLimiter);
  app.use("/api/orders", sensitiveLimiter);
  app.use("/api/payments", createPaymentsRouter(db, paymentDependencies));

  app.get("/api/gifts", async (_req, res, next) => {
    try {
      const gifts = await db.gift.findMany({
        where: { isActive: true, ...environmentGiftFilter },
        orderBy: { displayOrder: "asc" },
      });
      res.json(
        await Promise.all(
          gifts.map(async (gift) => ({
            ...publicGift(gift),
            availability: await availableQuantity(db, gift),
          })),
        ),
      );
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/gifts/:id", async (req, res, next) => {
    try {
      const gift = await db.gift.findUnique({ where: { id: req.params.id } });
      if (!gift || (isProduction && gift.isTestOnly))
        return res.status(404).json({ error: "Gift not found" });
      res.json({ ...publicGift(gift), availability: await availableQuantity(db, gift) });
    } catch (error) {
      next(error);
    }
  });

  const orderSchema = z.object({
    giftId: z.string().cuid(),
    guestName: z.string().trim().min(1).max(120),
    guestEmail: z.string().trim().email().max(254),
    personalizedMessage: z.string().trim().max(1000).default(""),
  });

  app.post("/api/orders", async (req, res, next) => {
    try {
      const data = orderSchema.parse(req.body);
      const order = await retrySerializableTransaction(() =>
        db.$transaction(
          async (tx) => {
            const gift = await tx.gift.findUnique({ where: { id: data.giftId } });
            if (!gift || !gift.isActive || (isProduction && gift.isTestOnly))
              throw Object.assign(new Error("Gift unavailable"), { status: 404 });
            if (gift.inventoryType === "LIMITED") {
              const reserved = await tx.inventoryReservation.aggregate({
                where: { giftId: gift.id, status: "RESERVED" },
                _sum: { quantity: true },
              });
              const purchased = await tx.inventoryReservation.aggregate({
                where: { giftId: gift.id, status: "COMPLETED" },
                _sum: { quantity: true },
              });
              if (
                gift.initialQuantity -
                  (reserved._sum.quantity || 0) -
                  (purchased._sum.quantity || 0) <
                1
              ) {
                throw Object.assign(new Error("Gift sold out"), { status: 409 });
              }
            }
            const expiresAt = new Date(
              Date.now() + Number(process.env.RESERVATION_EXPIRATION_MINUTES || 30) * 60_000,
            );
            const created = await tx.giftOrder.create({
              data: {
                giftId: gift.id,
                guestName: data.guestName,
                guestEmail: data.guestEmail,
                personalizedMessage: data.personalizedMessage,
                amount: gift.price,
                currency: gift.currency,
                reservationExpiresAt: gift.inventoryType === "LIMITED" ? expiresAt : null,
              },
            });
            if (gift.inventoryType === "LIMITED") {
              await tx.inventoryReservation.create({
                data: { giftId: gift.id, orderId: created.id, quantity: 1, expiresAt },
              });
            }
            await tx.payment.create({
              data: { orderId: created.id, amount: gift.price, currency: gift.currency },
            });
            return created;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        ),
      );
      res.status(201).json({ id: order.id, status: order.status, giftId: order.giftId });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/orders/:id", async (req, res, next) => {
    try {
      const order = await db.giftOrder.findUnique({
        where: { id: req.params.id },
        include: { gift: true },
      });
      if (!order) return res.status(404).json({ error: "Order not found" });
      res.json({
        id: order.id,
        status: order.status,
        giftName: { "es-AR": order.gift.nameEs, en: order.gift.nameEn },
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/orders/:id/status", async (req, res, next) => {
    try {
      const payment = await db.payment.findFirst({
        where: { orderId: req.params.id },
        orderBy: { createdAt: "desc" },
        include: { order: { select: { gift: { select: { nameEs: true, nameEn: true } } } } },
      });
      if (!payment) return res.status(404).json({ error: "Order not found" });
      res.json({
        status: payment.status,
        approvedAt: payment.approvedAt,
        giftName: {
          "es-AR": payment.order.gift.nameEs,
          en: payment.order.gift.nameEn,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  async function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.admin_session;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const session = await db.adminSession.findUnique({ where: { tokenHash } });
    if (!session || session.expiresAt <= new Date())
      return res.status(401).json({ error: "Unauthorized" });
    next();
  }

  app.get("/api/site-content", async (_req, res, next) => {
    try {
      const saved = await db.siteContent.findUnique({ where: { id: "default" } });
      res.json({ content: saved?.content ?? {} });
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/admin/site-content", requireAdmin, async (req, res, next) => {
    try {
      const content = siteContentSchema.parse(req.body);
      const saved = await db.siteContent.upsert({
        where: { id: "default" },
        create: { id: "default", content },
        update: { content },
      });
      res.json({ content: saved.content });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/admin/login", async (req, res, next) => {
    try {
      const { username, password } = z
        .object({ username: z.string(), password: z.string() })
        .parse(req.body);
      if (
        !process.env.ADMIN_USERNAME ||
        !process.env.ADMIN_PASSWORD ||
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
      ) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = crypto.randomBytes(32).toString("hex");
      await db.adminSession.create({
        data: {
          tokenHash: crypto.createHash("sha256").update(token).digest("hex"),
          expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
        },
      });
      res.cookie("admin_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 12 * 60 * 60 * 1000,
      });
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/admin/logout", requireAdmin, async (req, res) => {
    const token = req.cookies.admin_session;
    await db.adminSession.deleteMany({
      where: { tokenHash: crypto.createHash("sha256").update(token).digest("hex") },
    });
    res.clearCookie("admin_session");
    res.json({ ok: true });
  });

  app.get("/api/admin/dashboard", requireAdmin, async (_req, res, next) => {
    try {
      const [approved, pending, gifts, recent] = await Promise.all([
        db.giftOrder.count({ where: { status: "APPROVED" } }),
        db.giftOrder.count({ where: { status: "PENDING" } }),
        db.gift.findMany({
          where: { isActive: true, ...environmentGiftFilter },
          orderBy: { displayOrder: "asc" },
        }),
        db.giftOrder.findMany({
          take: 20,
          orderBy: { createdAt: "desc" },
          include: { gift: true, payments: true },
        }),
      ]);
      const collected = await db.giftOrder.aggregate({
        where: { status: "APPROVED" },
        _sum: { amount: true },
      });
      res.json({
        approvedGifts: approved,
        collectedAmount: collected._sum.amount || 0,
        pendingPayments: pending,
        gifts: await Promise.all(
          gifts.map(async (gift) => ({
            ...gift,
            availableQuantity: await availableQuantity(db, gift),
          })),
        ),
        recent,
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/orders", requireAdmin, async (_req, res, next) => {
    try {
      const orders = await db.giftOrder.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          giftId: true,
          guestName: true,
          personalizedMessage: true,
          amount: true,
          status: true,
          createdAt: true,
          gift: { select: { nameEs: true, nameEn: true } },
        },
      });
      res.json(orders);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/admin/gifts", requireAdmin, async (_req, res, next) => {
    try {
      const gifts = await db.gift.findMany({
        where: environmentGiftFilter,
        orderBy: { displayOrder: "asc" },
      });
      res.json(
        await Promise.all(
          gifts.map(async (gift) => ({
            ...gift,
            availableQuantity: await availableQuantity(db, gift),
          })),
        ),
      );
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/admin/gifts", requireAdmin, async (req, res, next) => {
    try {
      res.status(201).json(await db.gift.create({ data: giftSchema.parse(req.body) }));
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/admin/gifts/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().parse(req.params.id);
      res.json(await db.gift.update({ where: { id }, data: giftSchema.parse(req.body) }));
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/admin/gifts/:id/status", requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().parse(req.params.id);
      const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);
      res.json(await db.gift.update({ where: { id }, data: { isActive } }));
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/admin/gifts/:id/inventory", requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().parse(req.params.id);
      const { initialQuantity } = z
        .object({ initialQuantity: z.number().int().min(0) })
        .parse(req.body);
      res.json(await db.gift.update({ where: { id }, data: { initialQuantity } }));
    } catch (error) {
      next(error);
    }
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof z.ZodError)
      return res.status(400).json({ error: "Invalid request", details: error.flatten() });
    const status =
      typeof error === "object" && error && "status" in error ? Number(error.status) : 500;
    const message = error instanceof Error ? error.message : "Internal server error";
    if (status === 500) console.error(error);
    res.status(status).json({ error: message });
  });

  return app;
}
