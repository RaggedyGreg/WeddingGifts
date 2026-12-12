import assert from "node:assert/strict";
import test from "node:test";
import { calculateAvailableQuantity, retrySerializableTransaction } from "./inventory";

test("calculates availability without overselling", () => {
  assert.equal(calculateAvailableQuantity(2, 1, 0), 1);
  assert.equal(calculateAvailableQuantity(1, 1, 0), 0);
  assert.equal(calculateAvailableQuantity(1, 2, 1), 0);
});

test("retries serialization conflicts and returns a successful transaction result", async () => {
  let attempts = 0;
  const result = await retrySerializableTransaction(async () => {
    attempts += 1;
    if (attempts < 3) throw { code: "P2034" };
    return "committed";
  });
  assert.equal(result, "committed");
  assert.equal(attempts, 3);
});

test("does not retry non-serialization errors", async () => {
  let attempts = 0;
  await assert.rejects(
    () =>
      retrySerializableTransaction(async () => {
        attempts += 1;
        throw new Error("database unavailable");
      }),
    /database unavailable/,
  );
  assert.equal(attempts, 1);
});

test("stops retrying after the configured attempt limit", async () => {
  let attempts = 0;
  await assert.rejects(
    () =>
      retrySerializableTransaction(async () => {
        attempts += 1;
        throw { code: "P2034" };
      }, 2),
    (error) =>
      typeof error === "object" && error !== null && "code" in error && error.code === "P2034",
  );
  assert.equal(attempts, 2);
});
