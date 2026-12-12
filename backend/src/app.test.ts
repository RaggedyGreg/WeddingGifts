import assert from "node:assert/strict";
import crypto from "node:crypto";
import { afterEach, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import supertest from "supertest";
import { createApp, type AppDatabase } from "./app";
import { MercadoPagoConfigurationError } from "./services/mercadoPago";

const clients: PrismaClient[] = [];

function testDatabase(overrides: Partial<Record<keyof AppDatabase, object>>) {
  const client = new PrismaClient();
  clients.push(client);
  for (const [key, value] of Object.entries(overrides)) {
    Object.defineProperty(client, key, { configurable: true, value });
  }
  return client as AppDatabase;
}

afterEach(async () => {
  await Promise.all(clients.splice(0).map((client) => client.$disconnect()));
});

const gift = {
  id: "cm12345678901234567890123",
  nameEs: "Vajilla artesanal",
  nameEn: "Handmade dinnerware",
  descriptionEs: "Cerámica para la mesa.",
  descriptionEn: "Ceramics for our table.",
  imageUrl: "/gifts.png",
  price: 85000,
  currency: "ARS",
  category: "home",
  inventoryType: "LIMITED" as const,
  initialQuantity: 2,
  isActive: true,
  isTestOnly: false,
  displayOrder: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

test("public gift listing exposes localized catalog and backend availability only", async () => {
  const db = testDatabase({
    gift: {
      findMany: async () => [gift],
    },
    inventoryReservation: {
      aggregate: async ({ where }: { where: { status: string } }) => ({
        _sum: { quantity: where.status === "RESERVED" ? 1 : 0 },
      }),
    },
  });

  const response = await supertest(createApp(db)).get("/api/gifts").expect(200);
  assert.deepEqual(response.body[0].names, { "es-AR": gift.nameEs, en: gift.nameEn });
  assert.equal(response.body[0].availability, 1);
  assert.equal(response.body[0].isTestOnly, false);
  assert.equal("guestEmail" in response.body[0], false);
  assert.equal("personalizedMessage" in response.body[0], false);
});

test("gift detail returns not found for an unknown gift", async () => {
  const db = testDatabase({ gift: { findUnique: async () => null } });
  await supertest(createApp(db)).get("/api/gifts/missing").expect(404, { error: "Gift not found" });
});

test("public site content returns the persisted bilingual copy", async () => {
  const content = { heroIntro: { es: "Texto nuevo", en: "Updated text" } };
  const db = testDatabase({
    siteContent: {
      findUnique: async () => ({ id: "default", content }),
    },
  });

  await supertest(createApp(db)).get("/api/site-content").expect(200, { content });
});

test("admin can persist validated bilingual site content", async () => {
  const sessionToken = "test-admin-session";
  const sessionHash = crypto.createHash("sha256").update(sessionToken).digest("hex");
  let savedContent: unknown;
  const db = testDatabase({
    adminSession: {
      findUnique: async () => ({ tokenHash: sessionHash, expiresAt: new Date(Date.now() + 60_000) }),
    },
    siteContent: {
      upsert: async ({ create }: { create: { content: unknown } }) => {
        savedContent = create.content;
        return { content: create.content };
      },
    },
  });
  const content = {
    heroIntro: { es: "Texto nuevo", en: "Updated text" },
    paymentSuccessMessage: { es: "¡Gracias!", en: "Thank you!" },
  };

  await supertest(createApp(db))
    .put("/api/admin/site-content")
    .set("Cookie", `admin_session=${sessionToken}`)
    .send(content)
    .expect(200, { content });
  assert.deepEqual(savedContent, content);
});

test("admin rejects malformed site content", async () => {
  const sessionToken = "test-admin-session";
  const sessionHash = crypto.createHash("sha256").update(sessionToken).digest("hex");
  const db = testDatabase({
    adminSession: {
      findUnique: async () => ({ tokenHash: sessionHash, expiresAt: new Date(Date.now() + 60_000) }),
    },
  });

  await supertest(createApp(db))
    .put("/api/admin/site-content")
    .set("Cookie", `admin_session=${sessionToken}`)
    .send({ heroIntro: { es: "", en: "Updated text" } })
    .expect(400);
});

test("payment status exposes approval and gift name for the return page", async () => {
  const db = testDatabase({
    payment: {
      findFirst: async () => ({
        status: "APPROVED",
        approvedAt: new Date("2026-12-11T12:00:00Z"),
        order: { gift: { nameEs: "Vajilla artesanal", nameEn: "Handmade dinnerware" } },
      }),
    },
  });

  const response = await supertest(createApp(db)).get(`/api/orders/${gift.id}/status`).expect(200);
  assert.equal(response.body.status, "APPROVED");
  assert.deepEqual(response.body.giftName, {
    "es-AR": "Vajilla artesanal",
    en: "Handmade dinnerware",
  });
});

test("production hides test-only gifts from catalogs, details, and order creation", async () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    let catalogWhere: unknown;
    const testGift = { ...gift, isTestOnly: true };
    const transaction = { gift: { findUnique: async () => testGift } };
    const db = testDatabase({
      gift: {
        findMany: async ({ where }: { where: unknown }) => {
          catalogWhere = where;
          return [];
        },
        findUnique: async () => testGift,
      },
      $transaction: async (run: (tx: typeof transaction) => Promise<unknown>) => run(transaction),
    });
    const app = createApp(db);

    await supertest(app).get("/api/gifts").expect(200, []);
    assert.deepEqual(catalogWhere, { isActive: true, isTestOnly: false });
    await supertest(app).get(`/api/gifts/${gift.id}`).expect(404, { error: "Gift not found" });
    await supertest(app)
      .post("/api/orders")
      .send({ giftId: gift.id, guestName: "Guest", guestEmail: "guest@example.com" })
      .expect(404, { error: "Gift unavailable" });
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
});

test("development CORS allows the configured Vite origin", async () => {
  const previousFrontendUrl = process.env.FRONTEND_URL;
  process.env.FRONTEND_URL = "http://localhost:8443";
  try {
    const db = testDatabase({ gift: { findMany: async () => [] } });
    const response = await supertest(createApp(db))
      .get("/api/gifts")
      .set("Origin", "http://localhost:8443")
      .expect(200);
    assert.equal(response.headers["access-control-allow-origin"], "http://localhost:8443");
  } finally {
    if (previousFrontendUrl === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = previousFrontendUrl;
  }
});

test("API trusts only the explicitly configured proxy hop count", () => {
  const previousTrustProxyHops = process.env.TRUST_PROXY_HOPS;
  process.env.TRUST_PROXY_HOPS = "1";
  try {
    assert.equal(createApp(testDatabase({})).get("trust proxy"), 1);
    process.env.TRUST_PROXY_HOPS = "0";
    assert.equal(createApp(testDatabase({})).get("trust proxy"), false);
  } finally {
    if (previousTrustProxyHops === undefined) delete process.env.TRUST_PROXY_HOPS;
    else process.env.TRUST_PROXY_HOPS = previousTrustProxyHops;
  }
});

test("order creation reserves inventory in a serializable transaction", async () => {
  let createdOrder = false;
  let createdReservation = false;
  let createdPayment = false;
  let isolationLevel = "";
  const transaction = {
    gift: { findUnique: async () => gift },
    inventoryReservation: {
      aggregate: async () => ({ _sum: { quantity: 0 } }),
      create: async () => {
        createdReservation = true;
      },
    },
    giftOrder: {
      create: async () => {
        createdOrder = true;
        return { id: "cm12345678901234567890124", status: "PENDING", giftId: gift.id };
      },
    },
    payment: {
      create: async () => {
        createdPayment = true;
      },
    },
  };
  const db = testDatabase({
    $transaction: async (
      run: (tx: typeof transaction) => Promise<unknown>,
      options: { isolationLevel: string },
    ) => {
      isolationLevel = options.isolationLevel;
      return run(transaction);
    },
  });

  const response = await supertest(createApp(db))
    .post("/api/orders")
    .send({
      giftId: gift.id,
      guestName: "Guest",
      guestEmail: "guest@example.com",
      personalizedMessage: "Congratulations!",
    })
    .expect(201);

  assert.equal(response.body.status, "PENDING");
  assert.equal(createdOrder, true);
  assert.equal(createdReservation, true);
  assert.equal(createdPayment, true);
  assert.equal(isolationLevel, "Serializable");
});

test("order creation rejects sold-out gifts without creating an order", async () => {
  let orderCreated = false;
  const transaction = {
    gift: { findUnique: async () => ({ ...gift, initialQuantity: 1 }) },
    inventoryReservation: { aggregate: async () => ({ _sum: { quantity: 1 } }) },
    giftOrder: {
      create: async () => {
        orderCreated = true;
      },
    },
  };
  const db = testDatabase({
    $transaction: async (run: (tx: typeof transaction) => Promise<unknown>) => run(transaction),
  });

  await supertest(createApp(db))
    .post("/api/orders")
    .send({ giftId: gift.id, guestName: "Guest", guestEmail: "guest@example.com" })
    .expect(409, { error: "Gift sold out" });
  assert.equal(orderCreated, false);
});

test("invalid order input is rejected before database access", async () => {
  const db = testDatabase({});
  await supertest(createApp(db))
    .post("/api/orders")
    .send({ giftId: "not-a-cuid", guestName: "" })
    .expect(400);
  await supertest(createApp(db))
    .post("/api/orders")
    .send({ giftId: gift.id, guestName: "Guest" })
    .expect(400);
});

test("admin endpoints require an authenticated session", async () => {
  const db = testDatabase({});
  await supertest(createApp(db)).get("/api/admin/dashboard").expect(401, { error: "Unauthorized" });
  await supertest(createApp(db))
    .put("/api/admin/site-content")
    .send({ heroIntro: { es: "Texto", en: "Text" } })
    .expect(401, { error: "Unauthorized" });
});

test("admin login stores only a hashed session token and sets an HTTP-only cookie", async () => {
  const saved = {
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD,
  };
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "test-password";
  let tokenHash = "";
  const db = testDatabase({
    adminSession: {
      create: async ({ data }: { data: { tokenHash: string } }) => {
        tokenHash = data.tokenHash;
        return {};
      },
    },
  });

  try {
    const response = await supertest(createApp(db))
      .post("/api/admin/login")
      .send({ username: "admin", password: "test-password" })
      .expect(200);
    assert.match(tokenHash, /^[a-f0-9]{64}$/);
    assert.ok(response.headers["set-cookie"][0].includes("HttpOnly"));
  } finally {
    if (saved.username === undefined) delete process.env.ADMIN_USERNAME;
    else process.env.ADMIN_USERNAME = saved.username;
    if (saved.password === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = saved.password;
  }
});

test("webhook requests are rejected when signature validation is not configured", async () => {
  const previousSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  delete process.env.MERCADOPAGO_WEBHOOK_SECRET;
  try {
    const db = testDatabase({});
    await supertest(createApp(db))
      .post("/api/payments/webhook")
      .send({ data: { id: "123" } })
      .expect(401, { error: "Invalid webhook signature" });
  } finally {
    if (previousSecret === undefined) delete process.env.MERCADOPAGO_WEBHOOK_SECRET;
    else process.env.MERCADOPAGO_WEBHOOK_SECRET = previousSecret;
  }
});

test("production checkout creates a Mercado Pago order and returns its checkout URL", async () => {
  const saved = {
    token: process.env.MERCADOPAGO_ACCESS_TOKEN,
    frontend: process.env.FRONTEND_URL,
    fetch: globalThis.fetch,
  };
  process.env.MERCADOPAGO_ACCESS_TOKEN = "APP_USR-test-token";
  process.env.FRONTEND_URL = "https://wedding.example";
  let orderRequest: Record<string, unknown> | undefined;
  let idempotencyKey = "";
  globalThis.fetch = async (_input, init) => {
    orderRequest = JSON.parse(String(init?.body)) as Record<string, unknown>;
    idempotencyKey = new Headers(init?.headers).get("x-idempotency-key") || "";
    return new Response(
      JSON.stringify({
        id: "ORDTST123",
        checkout_url: "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=ORDTST123",
      }),
      {
        status: 201,
        headers: { "content-type": "application/json" },
      },
    );
  };

  try {
    const db = testDatabase({
      giftOrder: {
        findUnique: async () => ({
          id: gift.id,
          amount: gift.price,
          currency: gift.currency,
          guestEmail: "guest@example.com",
          gift,
        }),
      },
      payment: {
        updateMany: async (args: { data: { externalOrderId: string } }) => {
          assert.equal(args.data.externalOrderId, "ORDTST123");
          return { count: 1 };
        },
      },
    });
    const response = await supertest(createApp(db, { nodeEnv: "production" }))
      .post("/api/payments/create-checkout")
      .send({ orderId: gift.id })
      .expect(200);

    assert.equal(
      response.body.checkoutUrl,
      "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=ORDTST123",
    );
    assert.equal(response.body.orderId, "ORDTST123");
    assert.match(
      idempotencyKey,
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    assert.equal(orderRequest?.total_amount, "85000.00");
    assert.equal(orderRequest?.external_reference, gift.id);
    assert.deepEqual(orderRequest?.payer, { email: "guest@example.com" });
    const config = orderRequest?.config as {
      online: { success_url: string; auto_return: string };
    };
    assert.equal(
      config.online.success_url,
      `https://wedding.example/?payment=success&order=${gift.id}`,
    );
    assert.equal(config.online.auto_return, "approved");
  } finally {
    globalThis.fetch = saved.fetch;
    if (saved.token === undefined) delete process.env.MERCADOPAGO_ACCESS_TOKEN;
    else process.env.MERCADOPAGO_ACCESS_TOKEN = saved.token;
    if (saved.frontend === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = saved.frontend;
  }
});

test("checkout reports unavailable when Mercado Pago access token is not configured", async () => {
  const db = testDatabase({
    giftOrder: {
      findUnique: async () => ({
        id: gift.id,
        amount: gift.price,
        currency: gift.currency,
        guestEmail: "guest@example.com",
        gift,
      }),
    },
  });

  await supertest(
    createApp(db, {
      testBuyerEmail: "buyer-test@example.test",
      createCheckoutOrder: async () => {
        throw new MercadoPagoConfigurationError();
      },
    }),
  )
    .post("/api/payments/create-checkout")
    .send({ orderId: gift.id })
    .expect(503, {
      error:
        "Mercado Pago is not configured. Set MERCADOPAGO_ACCESS_TOKEN in the project .env, then restart the API.",
    });
});

test("development checkout uses the configured Mercado Pago test buyer email", async () => {
  let payerEmail = "";
  const db = testDatabase({
    giftOrder: {
      findUnique: async () => ({
        id: gift.id,
        amount: 1,
        currency: "ARS",
        guestEmail: "guest@example.com",
        gift,
      }),
    },
    payment: { updateMany: async () => ({ count: 1 }) },
  });

  await supertest(
    createApp(db, {
      nodeEnv: "development",
      testBuyerEmail: "buyer-test@example.test",
      createCheckoutOrder: async (order) => {
        payerEmail = order.guestEmail;
        return {
          id: "ORDTST123",
          checkoutUrl: "https://www.mercadopago.com.ar/checkout/test",
        };
      },
    }),
  )
    .post("/api/payments/create-checkout")
    .send({ orderId: gift.id })
    .expect(200);
  assert.equal(payerEmail, "buyer-test@example.test");
});

test("development checkout fails clearly when the test buyer email is not configured", async () => {
  let providerCalled = false;
  const db = testDatabase({
    giftOrder: {
      findUnique: async () => ({
        id: gift.id,
        amount: 1,
        currency: "ARS",
        guestEmail: "guest@example.com",
        gift,
      }),
    },
  });

  await supertest(
    createApp(db, {
      nodeEnv: "development",
      testBuyerEmail: "",
      createCheckoutOrder: async () => {
        providerCalled = true;
        return {
          id: "ORDTST123",
          checkoutUrl: "https://www.mercadopago.com.ar/checkout/test",
        };
      },
    }),
  )
    .post("/api/payments/create-checkout")
    .send({ orderId: gift.id })
    .expect(503, {
      error:
        "Test checkout requires MERCADOPAGO_TEST_BUYER_EMAIL to be set to the Argentina test buyer account email in .env.",
    });
  assert.equal(providerCalled, false);
});

test("production checkout keeps the guest email as the Mercado Pago payer email", async () => {
  let payerEmail = "";
  const db = testDatabase({
    giftOrder: {
      findUnique: async () => ({
        id: gift.id,
        amount: gift.price,
        currency: gift.currency,
        guestEmail: "guest@example.com",
        gift,
      }),
    },
    payment: { updateMany: async () => ({ count: 1 }) },
  });

  await supertest(
    createApp(db, {
      nodeEnv: "production",
      testBuyerEmail: "buyer-test@example.test",
      createCheckoutOrder: async (order) => {
        payerEmail = order.guestEmail;
        return {
          id: "ORDTST123",
          checkoutUrl: "https://www.mercadopago.com.ar/checkout/test",
        };
      },
    }),
  )
    .post("/api/payments/create-checkout")
    .send({ orderId: gift.id })
    .expect(200);
  assert.equal(payerEmail, "guest@example.com");
});

test("verified processed order webhook approves payment and reservation atomically", async () => {
  const saved = {
    token: process.env.MERCADOPAGO_ACCESS_TOKEN,
    secret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
    fetch: globalThis.fetch,
  };
  const secret = "test-webhook-secret";
  process.env.MERCADOPAGO_ACCESS_TOKEN = "test-token";
  process.env.MERCADOPAGO_WEBHOOK_SECRET = secret;
  const paymentOrder = {
    id: "ORDTST123",
    status: "processed",
    external_reference: gift.id,
    total_amount: `${gift.price}.00`,
    currency: gift.currency,
    transactions: {
      payments: [
        {
          id: "PAYTST123",
          amount: `${gift.price}.00`,
          status: "processed",
          payment_method: { id: "visa" },
        },
      ],
    },
  };
  globalThis.fetch = async () =>
    new Response(JSON.stringify(paymentOrder), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  const paymentChanges: string[] = [];
  const transaction = {
    giftOrder: {
      findUnique: async () => ({ id: gift.id, amount: gift.price, currency: gift.currency }),
      update: async () => {
        paymentChanges.push("order-approved");
      },
    },
    paymentEvent: {
      findUnique: async () => (paymentChanges.includes("event-recorded") ? { id: "event" } : null),
      create: async () => {
        paymentChanges.push("event-recorded");
      },
    },
    payment: {
      upsert: async () => {
        paymentChanges.push("payment-updated");
        return { id: "payment-record-id" };
      },
    },
    inventoryReservation: {
      updateMany: async () => {
        paymentChanges.push("reservation-completed");
      },
    },
  };
  const db = testDatabase({
    $transaction: async (run: (tx: typeof transaction) => Promise<unknown>) => run(transaction),
  });
  const requestId = "request-123";
  const timestamp = "1796420000";
  const manifest = `id:${paymentOrder.id};request-id:${requestId};ts:${timestamp};`;
  const signature = crypto.createHmac("sha256", secret).update(manifest).digest("hex");

  try {
    const app = createApp(db);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await supertest(app)
        .post("/api/payments/webhook")
        .set("x-request-id", requestId)
        .set("x-signature", `ts=${timestamp};v1=${signature}`)
        .send({ type: "order", data: { id: paymentOrder.id } })
        .expect(200);
    }
    assert.deepEqual(paymentChanges, [
      "payment-updated",
      "event-recorded",
      "order-approved",
      "reservation-completed",
    ]);
  } finally {
    globalThis.fetch = saved.fetch;
    if (saved.token === undefined) delete process.env.MERCADOPAGO_ACCESS_TOKEN;
    else process.env.MERCADOPAGO_ACCESS_TOKEN = saved.token;
    if (saved.secret === undefined) delete process.env.MERCADOPAGO_WEBHOOK_SECRET;
    else process.env.MERCADOPAGO_WEBHOOK_SECRET = saved.secret;
  }
});
