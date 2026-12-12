import assert from "node:assert/strict";
import { test } from "node:test";
import { getPaymentTransition } from "./payment-status";

test("approved payments complete their order and inventory reservation", () => {
  const expected = {
    paymentStatus: "APPROVED",
    orderStatus: "APPROVED",
    reservationStatus: "COMPLETED",
  };
  assert.deepEqual(getPaymentTransition("approved"), expected);
  assert.deepEqual(getPaymentTransition("processed"), expected);
});

test("definitively rejected payments fail the order and release inventory", () => {
  assert.deepEqual(getPaymentTransition("rejected"), {
    paymentStatus: "FAILED",
    orderStatus: "FAILED",
    reservationStatus: "RELEASED",
  });
  assert.deepEqual(getPaymentTransition("cancelled"), {
    paymentStatus: "CANCELLED",
    orderStatus: "CANCELLED",
    reservationStatus: "RELEASED",
  });
});

test("pending and refunded payments do not consume inventory reservations", () => {
  assert.deepEqual(getPaymentTransition("in_process"), { paymentStatus: "PENDING" });
  assert.deepEqual(getPaymentTransition("refunded"), { paymentStatus: "REFUNDED" });
});
