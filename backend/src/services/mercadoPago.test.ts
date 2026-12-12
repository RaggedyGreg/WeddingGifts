import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";
import {
  createCheckoutOrder,
  getOrder,
  MercadoPagoConfigurationError,
  verifyWebhookSignature,
} from "./mercadoPago";

const checkoutOrder = {
  id: "local-order-123",
  amount: 85000,
  currency: "ARS",
  guestEmail: "guest@example.com",
  gift: { id: "gift-123", nameEs: "Vajilla" },
};

test("creates a Checkout Pro order with return URLs, payer, and idempotency key", async () => {
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  const options = {
    accessToken: "APP_USR-test-access-token",
    frontendUrl: "https://wedding.example",
    fetchImplementation: async (input: string | URL | Request, init?: RequestInit) => {
      requests.push({ url: String(input), init });
      return Response.json({
        id: "ORDTST123",
        checkout_url: "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=ORDTST123",
      });
    },
  };

  const result = await createCheckoutOrder(checkoutOrder, options);
  await createCheckoutOrder(checkoutOrder, options);

  assert.equal(requests[0].url, "https://api.mercadopago.com/v1/orders");
  assert.equal(
    new Headers(requests[0].init?.headers).get("authorization"),
    "Bearer APP_USR-test-access-token",
  );
  const idempotencyKey = new Headers(requests[0].init?.headers).get("x-idempotency-key");
  assert.match(
    idempotencyKey ?? "",
    /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
  assert.equal(new Headers(requests[1].init?.headers).get("x-idempotency-key"), idempotencyKey);

  const body = JSON.parse(String(requests[0].init?.body));
  assert.equal(body.type, "online");
  assert.equal(body.processing_mode, "manual");
  assert.equal(body.total_amount, "85000.00");
  assert.equal(body.external_reference, checkoutOrder.id);
  assert.deepEqual(body.payer, { email: checkoutOrder.guestEmail });
  assert.deepEqual(body.items[0], {
    title: "Vajilla",
    quantity: 1,
    unit_price: "85000.00",
  });
  assert.deepEqual(body.config.online, {
    success_url: `https://wedding.example/?payment=success&order=${checkoutOrder.id}`,
    failure_url: `https://wedding.example/?payment=failed&order=${checkoutOrder.id}`,
    pending_url: `https://wedding.example/?payment=pending&order=${checkoutOrder.id}`,
    auto_return: "approved",
  });
  assert.deepEqual(result, {
    id: "ORDTST123",
    checkoutUrl: "https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=ORDTST123",
  });
});

test("order lookup encodes the provider order ID and validates its payment details", async () => {
  let requestUrl = "";
  const order = await getOrder("ORDTST/123", {
    accessToken: "APP_USR-test-access-token",
    fetchImplementation: async (input) => {
      requestUrl = String(input);
      return Response.json({
        id: "ORDTST/123",
        status: "processed",
        external_reference: checkoutOrder.id,
        total_amount: "85000.00",
        currency: "ARS",
        transactions: {
          payments: [
            {
              id: "PAYTST123",
              amount: "85000.00",
              status: "processed",
              payment_method: { id: "visa" },
            },
          ],
        },
      });
    },
  });

  assert.equal(requestUrl, "https://api.mercadopago.com/v1/orders/ORDTST%2F123");
  assert.equal(order.transactions?.payments?.[0].status, "processed");
});

test("provider calls fail explicitly when the access token is missing", async () => {
  await assert.rejects(getOrder("ORDTST123", { accessToken: "" }), MercadoPagoConfigurationError);
});

test("webhook verification requires a valid HMAC and request ID", () => {
  const secret = "webhook-secret";
  const orderId = "ORDTST123";
  const requestId = "request-123";
  const timestamp = "1796420000";
  const manifest = `id:${orderId};request-id:${requestId};ts:${timestamp};`;
  const hash = crypto.createHmac("sha256", secret).update(manifest).digest("hex");

  assert.equal(
    verifyWebhookSignature(orderId, `ts=${timestamp};v1=${hash}`, requestId, {
      webhookSecret: secret,
    }),
    true,
  );
  assert.equal(
    verifyWebhookSignature(orderId, `ts=${timestamp};v1=${hash}`, undefined, {
      webhookSecret: secret,
    }),
    false,
  );
  assert.equal(
    verifyWebhookSignature(orderId, `ts=${timestamp};v1=${hash.slice(1)}`, requestId, {
      webhookSecret: secret,
    }),
    false,
  );
});
