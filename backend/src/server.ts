import { PrismaClient } from "@prisma/client";
import { once } from "node:events";
import { pathToFileURL } from "node:url";
import { createApp, type AppDatabase } from "./app";
import { validateProductionEnvironment } from "./config";

type ServerOptions = {
  database?: PrismaClient;
  port?: number;
  reconciliationIntervalMs?: number;
  log?: (message: string, error?: unknown) => void;
};

export async function reconcileExpiredReservations(
  database: AppDatabase,
  now = new Date(),
): Promise<number> {
  return database.$transaction(async (tx) => {
    const expired = await tx.inventoryReservation.findMany({
      where: { status: "RESERVED", expiresAt: { lt: now } },
      include: { order: true },
    });

    let released = 0;
    for (const reservation of expired) {
      if (reservation.order.status !== "PENDING") continue;

      await tx.giftOrder.update({
        where: { id: reservation.orderId },
        data: { status: "EXPIRED" },
      });
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: { status: "EXPIRED" },
      });
      released += 1;
    }
    return released;
  });
}

export async function startServer(options: ServerOptions = {}) {
  validateProductionEnvironment();
  const database = options.database ?? new PrismaClient();
  const port = options.port ?? Number(process.env.PORT || 3000);
  const intervalMs = options.reconciliationIntervalMs ?? 60_000;
  const log = options.log ?? ((message, error) => console.error(message, error ?? ""));
  const app = createApp(database);
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/ready", async (_req, res) => {
    try {
      await database.$queryRaw`SELECT 1`;
      res.json({ status: "ready" });
    } catch (error) {
      log("Database readiness check failed", error);
      res.status(503).json({ status: "not_ready" });
    }
  });

  const server = app.listen(port);
  await once(server, "listening");
  const reconciliation = setInterval(() => {
    void reconcileExpiredReservations(database).catch((error) => {
      log("Reservation reconciliation failed", error);
    });
  }, intervalMs);
  reconciliation.unref();

  return {
    server,
    async stop() {
      clearInterval(reconciliation);
      if (server.listening)
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      await database.$disconnect();
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void import("dotenv/config")
    .then(() => startServer({ port: Number(process.env.PORT || 3000) }))
    .then(({ stop }) => {
      console.log(`Wedding Gifts API listening on port ${Number(process.env.PORT || 3000)}`);
      let stopping = false;
      const shutdown = () => {
        if (stopping) return;
        stopping = true;
        void stop().catch((error) => {
          console.error("Server shutdown failed", error);
          process.exitCode = 1;
        });
      };
      process.on("SIGINT", shutdown);
      process.on("SIGTERM", shutdown);
    })
    .catch((error) => {
      console.error("Server startup failed", error);
      process.exitCode = 1;
    });
}
