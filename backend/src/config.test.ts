import assert from "node:assert/strict";
import { test } from "node:test";
import { getProductionConfigIssues } from "./config";

const validProductionConfig: NodeJS.ProcessEnv = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://wedding:example@db:5432/wedding_gifts",
  FRONTEND_URL: "https://wedding.example",
  ADMIN_USERNAME: "registry-admin",
  ADMIN_PASSWORD: "a-secure-example-password-123",
  MERCADOPAGO_ACCESS_TOKEN: "production-token-placeholder",
  MERCADOPAGO_WEBHOOK_SECRET: "production-webhook-placeholder",
  TRUST_PROXY_HOPS: "1",
};

test("production config accepts HTTPS, credentials, webhook, and proxy settings", () => {
  assert.deepEqual(getProductionConfigIssues(validProductionConfig), []);
});

test("production config rejects local URLs, short admin passwords, and missing webhook secrets", () => {
  const issues = getProductionConfigIssues({
    ...validProductionConfig,
    FRONTEND_URL: "http://localhost:8443",
    ADMIN_PASSWORD: "short",
    MERCADOPAGO_WEBHOOK_SECRET: "",
  });
  assert.ok(issues.some((issue) => issue.includes("FRONTEND_URL")));
  assert.ok(issues.some((issue) => issue.includes("ADMIN_PASSWORD")));
  assert.ok(issues.some((issue) => issue.includes("MERCADOPAGO_WEBHOOK_SECRET")));
});

test("development config does not require production secrets", () => {
  assert.deepEqual(getProductionConfigIssues({ NODE_ENV: "development" }), []);
});
