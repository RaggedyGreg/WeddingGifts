import type { GiftOrderStatus, PaymentStatus, ReservationStatus } from "@prisma/client";

type PaymentTransition = {
  paymentStatus: PaymentStatus;
  orderStatus?: GiftOrderStatus;
  reservationStatus?: ReservationStatus;
};

export function getPaymentTransition(providerStatus: string): PaymentTransition {
  switch (providerStatus) {
    case "approved":
    case "processed":
      return {
        paymentStatus: "APPROVED",
        orderStatus: "APPROVED",
        reservationStatus: "COMPLETED",
      };
    case "rejected":
      return {
        paymentStatus: "FAILED",
        orderStatus: "FAILED",
        reservationStatus: "RELEASED",
      };
    case "cancelled":
      return {
        paymentStatus: "CANCELLED",
        orderStatus: "CANCELLED",
        reservationStatus: "RELEASED",
      };
    case "refunded":
    case "charged_back":
      return { paymentStatus: "REFUNDED" };
    default:
      return { paymentStatus: "PENDING" };
  }
}
