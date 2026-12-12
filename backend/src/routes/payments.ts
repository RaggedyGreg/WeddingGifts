import type { Prisma } from "@prisma/client";
import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import type { AppDatabase } from "../database";
import { getPaymentTransition } from "../payment-status";
import { createCheckoutOrder, getOrder, verifyWebhookSignature } from "../services/mercadoPago";

const checkoutRequestSchema = z.object({ orderId: z.string().cuid() });
const paymentEventSchema = z.object({
  data: z.object({ id: z.union([z.string().min(1), z.number().int().positive()]) }),
});

export type PaymentsRouterDependencies = {
  createCheckoutOrder?: typeof createCheckoutOrder;
  nodeEnv?: string;
  testBuyerEmail?: string;
};

export function createPaymentsRouter(
  db: AppDatabase,
  dependencies: PaymentsRouterDependencies = {},
) {
  const router = Router();
  const createOrder = dependencies.createCheckoutOrder ?? createCheckoutOrder;
  const isTestEnvironment = (dependencies.nodeEnv ?? process.env.NODE_ENV) !== "production";
  const testBuyerEmail = dependencies.testBuyerEmail ?? process.env.MERCADOPAGO_TEST_BUYER_EMAIL;

  router.post("/create-checkout", async (req, res, next) => {
    try {
      const { orderId } = checkoutRequestSchema.parse(req.body);
      const order = await db.giftOrder.findUnique({
        where: { id: orderId },
        include: { gift: true },
      });
      if (!order) return res.status(404).json({ error: "Order not found" });
      if (!order.guestEmail) {
        return res.status(409).json({ error: "A guest email is required for checkout" });
      }

      const payerEmail = isTestEnvironment
        ? z.string().email().safeParse(testBuyerEmail)
        : { success: true as const, data: order.guestEmail };
      if (!payerEmail.success) {
        return res.status(503).json({
          error:
            "Test checkout requires MERCADOPAGO_TEST_BUYER_EMAIL to be set to the Argentina test buyer account email in .env.",
        });
      }

      const checkout = await createOrder({ ...order, guestEmail: payerEmail.data });
      await db.payment.updateMany({
        where: { orderId: order.id },
        data: { externalOrderId: checkout.id },
      });
      res.json({ orderId: checkout.id, checkoutUrl: checkout.checkoutUrl });
    } catch (error) {
      next(error);
    }
  });

  router.post("/webhook", async (req, res, next) => {
    try {
      const event = paymentEventSchema.safeParse(req.body);
      if (!event.success) return res.status(400).json({ error: "Missing or invalid order id" });
      const paymentId = String(event.data.data.id);
      if (
        !verifyWebhookSignature(paymentId, req.header("x-signature"), req.header("x-request-id"))
      ) {
        return res.status(401).json({ error: "Invalid webhook signature" });
      }

      const paymentOrder = await getOrder(paymentId);
      await persistPaymentEvent(db, paymentOrder, req.body);
      res.sendStatus(200);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

async function persistPaymentEvent(
  db: AppDatabase,
  paymentOrder: Awaited<ReturnType<typeof getOrder>>,
  payload: Prisma.InputJsonValue,
) {
  await db.$transaction(async (tx) => {
    const order = await tx.giftOrder.findUnique({
      where: { id: paymentOrder.external_reference },
    });
    if (!order) return;
    const payments = paymentOrder.transactions?.payments ?? [];
    const transactionPayment =
      payments.find((payment) => payment.status === "processed") ?? payments.at(-1);
    if (
      Number(paymentOrder.total_amount) !== order.amount ||
      paymentOrder.currency !== order.currency ||
      (transactionPayment?.amount !== undefined &&
        Number(transactionPayment.amount) !== order.amount)
    ) {
      throw new Error("Payment amount or currency mismatch");
    }

    const providerStatus = transactionPayment?.status ?? paymentOrder.status;
    const eventId = `${paymentOrder.id}:${transactionPayment?.id ?? "none"}:${providerStatus}`;
    const existingEvent = await tx.paymentEvent.findUnique({
      where: { externalEventId: eventId },
    });
    if (existingEvent) return;

    const transition = getPaymentTransition(providerStatus);
    const storedPayment = await tx.payment.upsert({
      where: { externalOrderId: paymentOrder.id },
      update: {
        status: transition.paymentStatus,
        externalPaymentId: transactionPayment?.id,
        paymentMethod: transactionPayment?.payment_method?.id,
        approvedAt: transition.paymentStatus === "APPROVED" ? new Date() : null,
      },
      create: {
        orderId: order.id,
        externalOrderId: paymentOrder.id,
        externalPaymentId: transactionPayment?.id,
        amount: order.amount,
        currency: order.currency,
        status: transition.paymentStatus,
        paymentMethod: transactionPayment?.payment_method?.id,
        approvedAt: transition.paymentStatus === "APPROVED" ? new Date() : null,
      },
    });
    await tx.paymentEvent.create({
      data: {
        paymentId: storedPayment.id,
        externalEventId: eventId,
        eventType: providerStatus,
        payload,
        processedAt: new Date(),
      },
    });

    if (transition.orderStatus) {
      await tx.giftOrder.update({
        where: { id: order.id },
        data: { status: transition.orderStatus },
      });
    }
    if (transition.reservationStatus) {
      await tx.inventoryReservation.updateMany({
        where: { orderId: order.id, status: "RESERVED" },
        data: { status: transition.reservationStatus },
      });
    }
  });
}
