export function getProductionConfigIssues(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV !== "production") return [];

  const required = [
    "DATABASE_URL",
    "FRONTEND_URL",
    "ADMIN_USERNAME",
    "ADMIN_PASSWORD",
    "MERCADOPAGO_ACCESS_TOKEN",
    "MERCADOPAGO_WEBHOOK_SECRET",
    "TRUST_PROXY_HOPS",
  ];
  const issues = required.filter((name) => !env[name]?.trim()).map((name) => `${name} is required`);

  if (env.DATABASE_URL?.trim()) {
    try {
      const databaseUrl = new URL(env.DATABASE_URL);
      if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol))
        issues.push("DATABASE_URL must use PostgreSQL");
    } catch {
      issues.push("DATABASE_URL must be a valid PostgreSQL URL");
    }
  }

  if (env.FRONTEND_URL?.trim()) {
    try {
      const frontendUrl = new URL(env.FRONTEND_URL);
      if (frontendUrl.protocol !== "https:" || frontendUrl.origin !== env.FRONTEND_URL)
        issues.push("FRONTEND_URL must be an HTTPS origin without a trailing slash");
    } catch {
      issues.push("FRONTEND_URL must be a valid HTTPS origin");
    }
  }

  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length < 20)
    issues.push("ADMIN_PASSWORD must be at least 20 characters");

  const proxyHops = Number(env.TRUST_PROXY_HOPS);
  if (!Number.isInteger(proxyHops) || proxyHops < 1)
    issues.push("TRUST_PROXY_HOPS must be a positive integer");

  return issues;
}

export function validateProductionEnvironment(env: NodeJS.ProcessEnv = process.env) {
  const issues = getProductionConfigIssues(env);
  if (issues.length > 0) {
    throw new Error(`Invalid production configuration: ${issues.join("; ")}`);
  }
}
