import assert from "node:assert/strict";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { reconcileExpiredReservations, startServer } from "./server";

test("server starts, responds to health checks, and shuts down cleanly", async () => {
  const database = new PrismaClient();
  const instance = await startServer({
    database,
    port: 0,
    reconciliationIntervalMs: 60_000,
  });
  Object.defineProperty(database, "$queryRaw", {
    configurable: true,
    value: async () => [{ "?column?": 1 }],
  });

  try {
    const address = instance.server.address();
    assert.ok(address && typeof address !== "string");
    const response = await fetch(`http://127.0.0.1:${address.port}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
    const readiness = await fetch(`http://127.0.0.1:${address.port}/ready`);
    assert.equal(readiness.status, 200);
    assert.deepEqual(await readiness.json(), { status: "ready" });
  } finally {
    await instance.stop();
  }
  assert.equal(instance.server.listening, false);
});

test("reservation reconciliation expires only pending orders", async () => {
  const updatedOrders: string[] = [];
  const updatedReservations: string[] = [];
  const transaction = {
    inventoryReservation: {
      findMany: async () => [
        { id: "reservation-pending", orderId: "order-pending", order: { status: "PENDING" } },
        { id: "reservation-approved", orderId: "order-approved", order: { status: "APPROVED" } },
      ],
      update: async ({ where }: { where: { id: string } }) => {
        updatedReservations.push(where.id);
      },
    },
    giftOrder: {
      update: async ({ where }: { where: { id: string } }) => {
        updatedOrders.push(where.id);
      },
    },
  };
  const database = new PrismaClient();
  Object.defineProperty(database, "$transaction", {
    configurable: true,
    value: async (run: (tx: typeof transaction) => Promise<number>) => run(transaction),
  });

  try {
    const count = await reconcileExpiredReservations(database, new Date("2026-12-04T00:00:00Z"));
    assert.equal(count, 1);
    assert.deepEqual(updatedOrders, ["order-pending"]);
    assert.deepEqual(updatedReservations, ["reservation-pending"]);
  } finally {
    await database.$disconnect();
  }
});
