import crypto from "node:crypto";
import { z } from "zod";

const apiBaseUrl = "https://api.mercadopago.com";

export type MercadoPagoConfig = {
  accessToken?: string;
  webhookSecret?: string;
  frontendUrl?: string;
  fetchImplementation?: typeof fetch;
};

type CheckoutOrder = {
  id: string;
  amount: number;
  currency: string;
  guestEmail: string;
  gift: { id: string; nameEs: string };
};

const createdOrderSchema = z.object({
  id: z.string().min(1),
  checkout_url: z.string().url(),
});

const orderPaymentSchema = z.object({
  id: z.string().min(1),
  status: z.string().min(1),
  amount: z.union([z.string(), z.number()]).optional(),
  payment_method: z.object({ id: z.string().optional() }).optional(),
});

const orderSchema = z.object({
  id: z.string().min(1),
  status: z.string().min(1),
  external_reference: z.string().min(1),
  total_amount: z.union([z.string(), z.number()]),
  currency: z.string().length(3),
  transactions: z
    .object({
      payments: z.array(orderPaymentSchema).optional(),
    })
    .optional(),
});

export class MercadoPagoConfigurationError extends Error {
  readonly status = 503;

  constructor() {
    super(
      "Mercado Pago is not configured. Set MERCADOPAGO_ACCESS_TOKEN in the project .env, then restart the API.",
    );
    this.name = "MercadoPagoConfigurationError";
  }
}

function getConfig(overrides: MercadoPagoConfig = {}): Required<MercadoPagoConfig> {
  return {
    accessToken: overrides.accessToken ?? process.env.MERCADOPAGO_ACCESS_TOKEN ?? "",
    webhookSecret: overrides.webhookSecret ?? process.env.MERCADOPAGO_WEBHOOK_SECRET ?? "",
    frontendUrl: overrides.frontendUrl ?? process.env.FRONTEND_URL ?? "http://localhost:8443",
    fetchImplementation: overrides.fetchImplementation ?? globalThis.fetch,
  };
}

async function providerRequest<T>(
  path: string,
  init: RequestInit,
  schema: z.ZodType<T>,
  config: Required<MercadoPagoConfig>,
): Promise<T> {
  if (!config.accessToken) throw new MercadoPagoConfigurationError();

  const response = await config.fetchImplementation(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      Authorization: `Bearer ${config.accessToken}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Mercado Pago request failed (${response.status}): ${await response.text()}`);
  }
  return schema.parse(await response.json());
}

function idempotencyKey(orderId: string) {
  const namespace = Buffer.from("6ba7b8109dad11d180b400c04fd430c8", "hex");
  const digest = crypto
    .createHash("sha1")
    .update(namespace)
    .update(`wedding-gift-order:${orderId}`)
    .digest();
  digest[6] = (digest[6] & 0x0f) | 0x50;
  digest[8] = (digest[8] & 0x3f) | 0x80;
  const hex = digest.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function formatAmount(amount: number) {
  return amount.toFixed(2);
}

export async function createCheckoutOrder(order: CheckoutOrder, overrides?: MercadoPagoConfig) {
  const config = getConfig(overrides);
  const createdOrder = await providerRequest(
    "/v1/orders",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Idempotency-Key": idempotencyKey(order.id),
      },
      body: JSON.stringify({
        type: "online",
        processing_mode: "manual",
        total_amount: formatAmount(order.amount),
        external_reference: order.id,
        payer: { email: order.guestEmail },
        items: [
          {
            title: order.gift.nameEs,
            quantity: 1,
            unit_price: formatAmount(order.amount),
          },
        ],
        config: {
          online: {
            success_url: `${config.frontendUrl}/?payment=success&order=${order.id}`,
            failure_url: `${config.frontendUrl}/?payment=failed&order=${order.id}`,
            pending_url: `${config.frontendUrl}/?payment=pending&order=${order.id}`,
            auto_return: "approved",
          },
        },
      }),
    },
    createdOrderSchema,
    config,
  );
  return { id: createdOrder.id, checkoutUrl: createdOrder.checkout_url };
}

export async function getOrder(orderId: string, overrides?: MercadoPagoConfig) {
  const config = getConfig(overrides);
  return providerRequest(
    `/v1/orders/${encodeURIComponent(orderId)}`,
    { method: "GET" },
    orderSchema,
    config,
  );
}

export function verifyWebhookSignature(
  paymentId: string,
  signature: string | undefined,
  requestId: string | undefined,
  overrides?: Pick<MercadoPagoConfig, "webhookSecret">,
) {
  const secret = overrides?.webhookSecret ?? process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret || !signature || !requestId) return false;

  const timestamp = /(?:^|;)ts=(\d+)/.exec(signature)?.[1];
  const receivedHash = /(?:^|;)v1=([a-f0-9]+)/.exec(signature)?.[1];
  if (!timestamp || !receivedHash) return false;

  const manifest = `id:${paymentId};request-id:${requestId};ts:${timestamp};`;
  const expectedHash = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  const receivedBytes = Buffer.from(receivedHash);
  const expectedBytes = Buffer.from(expectedHash);
  return (
    receivedBytes.length === expectedBytes.length &&
    crypto.timingSafeEqual(receivedBytes, expectedBytes)
  );
}
