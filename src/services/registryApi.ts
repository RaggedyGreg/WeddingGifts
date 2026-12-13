import type { Gift, GiftRecord } from "@/types/registry";
import { defaultSiteCopy, type SiteCopy } from "@/content/siteCopy";

const isWordPressBuild = import.meta.env.MODE.startsWith("wordpress");
const configuredApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
const apiUrl = isWordPressBuild
  ? window.WEDDING_REGISTRY_CONFIG?.apiBaseUrl ?? "/wp-json/wedding-registry/v1"
  : configuredApiUrl
    ? configuredApiUrl.replace(/\/$/, "")
    : import.meta.env.DEV
      ? "http://localhost:3000"
      : "";

type ApiGift = {
  id: string;
  names: { "es-AR": string; en: string };
  descriptions: { "es-AR": string; en: string };
  imageUrl: string;
  price: number;
  initialQuantity: number;
  availability: number | null;
  isActive: boolean;
  isTestOnly: boolean;
  inventoryType: Gift["inventoryType"];
  category: string;
  displayOrder: number;
};

type ApiAdminGift = {
  id: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  imageUrl: string;
  price: number;
  inventoryType: Gift["inventoryType"];
  initialQuantity: number;
  availableQuantity: number | null;
  isActive: boolean;
  isTestOnly: boolean;
  category: string;
  displayOrder: number;
};

type CreateOrderInput = {
  giftId: string;
  guestName: string;
  guestEmail: string;
  personalizedMessage: string;
};

type ApiAdminOrder = {
  giftId: string;
  gift: { nameEs: string; nameEn: string };
  guestName: string;
  personalizedMessage: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "FAILED" | "CANCELLED" | "EXPIRED";
  createdAt: string;
};

export type OrderPaymentStatus = {
  status: "PENDING" | "APPROVED" | "FAILED" | "CANCELLED" | "REFUNDED";
  giftName: { "es-AR": string; en: string };
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, init);
  const body = await response.text();
  let payload: unknown;

  try {
    payload = body ? JSON.parse(body) : undefined;
  } catch {
    throw new Error(`The server returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload
        ? String(payload.error)
        : typeof payload === "object" && payload !== null && "message" in payload
          ? String(payload.message)
          : `Request failed (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
}

export async function getGifts(): Promise<Gift[]> {
  const apiGifts = await requestJson<ApiGift[]>(isWordPressBuild ? "/gifts" : "/api/gifts");
  return apiGifts.map((gift) => ({
    id: gift.id,
    names: [gift.names["es-AR"], gift.names.en],
    descriptions: [gift.descriptions["es-AR"], gift.descriptions.en],
    imageUrl: gift.imageUrl,
    price: gift.price,
    initialQuantity: gift.initialQuantity,
    inventoryType: gift.inventoryType,
    quantity: gift.availability === null ? -1 : gift.availability,
    isActive: gift.isActive,
    isTestOnly: gift.isTestOnly,
    category: gift.category,
    displayOrder: gift.displayOrder,
  }));
}

export async function getSiteCopy(): Promise<unknown> {
  if (isWordPressBuild) return defaultSiteCopy;
  const response = await requestJson<{ content: unknown }>("/api/site-content");
  return response.content;
}

export async function updateAdminSiteCopy(content: SiteCopy): Promise<unknown> {
  const response = await requestJson<{ content: unknown }>("/api/admin/site-content", {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  return response.content;
}

export function updateAdminGift(gift: Gift) {
  return requestJson<unknown>(`/api/admin/gifts/${gift.id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nameEs: gift.names[0],
      nameEn: gift.names[1],
      descriptionEs: gift.descriptions[0],
      descriptionEn: gift.descriptions[1],
      imageUrl: gift.imageUrl,
      price: gift.price,
      currency: "ARS",
      category: gift.category,
      inventoryType: gift.inventoryType,
      initialQuantity: gift.initialQuantity,
      isActive: gift.isActive,
      displayOrder: gift.displayOrder,
    }),
  });
}

export function getOrderPaymentStatus(orderId: string) {
  if (isWordPressBuild) {
    const storedAttempt = window.sessionStorage.getItem(`wedding-gift-checkout:${orderId}`);
    if (!storedAttempt) {
      throw new Error("This browser session does not have the payment verification details.");
    }

    const stored: unknown = JSON.parse(storedAttempt);
    if (
      typeof stored !== "object" ||
      stored === null ||
      !("providerOrderId" in stored) ||
      typeof stored.providerOrderId !== "string" ||
      !("statusToken" in stored) ||
      typeof stored.statusToken !== "string"
    ) {
      throw new Error("This browser session has invalid payment verification details.");
    }

    return requestJson<OrderPaymentStatus>("/payment-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...stored, attemptId: orderId }),
    });
  }
  return requestJson<OrderPaymentStatus>(`/api/orders/${encodeURIComponent(orderId)}/status`);
}

export function createGiftOrder(input: CreateOrderInput) {
  return requestJson<{ id: string }>("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export function createCheckout(orderId: string) {
  return requestJson<{ checkoutUrl: string }>("/api/payments/create-checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });
}

export async function startGiftCheckout(input: CreateOrderInput, language: "es" | "en") {
  if (isWordPressBuild) {
    const attemptId = crypto.randomUUID();
    const checkout = await requestJson<{
      checkoutUrl: string;
      providerOrderId: string;
      statusToken: string;
    }>("/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attemptId,
        giftId: input.giftId,
        guestEmail: input.guestEmail,
        language,
      }),
    });
    window.sessionStorage.setItem(
      `wedding-gift-checkout:${attemptId}`,
      JSON.stringify({
        providerOrderId: checkout.providerOrderId,
        statusToken: checkout.statusToken,
      }),
    );
    return checkout.checkoutUrl;
  }

  const order = await createGiftOrder(input);
  const checkout = await createCheckout(order.id);
  return checkout.checkoutUrl;
}

export function loginAdmin(username: string, password: string) {
  return requestJson<{ ok: boolean }>("/api/admin/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

export async function getAdminGiftRecords(): Promise<GiftRecord[]> {
  const orders = await requestJson<ApiAdminOrder[]>("/api/admin/orders", {
    credentials: "include",
  });
  return orders.map((order) => ({
    giftId: order.giftId,
    giftName: [order.gift.nameEs, order.gift.nameEn],
    giverName: order.guestName,
    message: order.personalizedMessage,
    amount: order.amount,
    status: order.status === "APPROVED" ? "success" : order.status === "PENDING" ? "pending" : "failed",
    date: order.createdAt.slice(0, 10),
  }));
}

export async function getAdminGifts(): Promise<Gift[]> {
  const gifts = await requestJson<ApiAdminGift[]>("/api/admin/gifts", {
    credentials: "include",
  });
  return gifts.map((gift) => ({
    id: gift.id,
    names: [gift.nameEs, gift.nameEn],
    descriptions: [gift.descriptionEs, gift.descriptionEn],
    imageUrl: gift.imageUrl,
    price: gift.price,
    initialQuantity: gift.initialQuantity,
    inventoryType: gift.inventoryType,
    quantity: gift.inventoryType === "UNLIMITED" ? -1 : (gift.availableQuantity ?? 0),
    isActive: gift.isActive,
    isTestOnly: gift.isTestOnly,
    category: gift.category,
    displayOrder: gift.displayOrder,
  }));
}
