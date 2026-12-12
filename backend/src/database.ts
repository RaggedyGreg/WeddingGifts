import type { PrismaClient } from "@prisma/client";

export type AppDatabase = Pick<
  PrismaClient,
  | "gift"
  | "giftOrder"
  | "payment"
  | "inventoryReservation"
  | "paymentEvent"
  | "adminSession"
  | "siteContent"
  | "$transaction"
>;
