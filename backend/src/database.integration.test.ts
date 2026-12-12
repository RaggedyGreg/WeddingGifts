import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";
import supertest from "supertest";
import { giftImages } from "../prisma/gifts-images";
import { createApp } from "./app";

test("the seeded catalog contains every gift and mapped image", async (t) => {
  const database = new PrismaClient();
  try {
    await database.$connect();
  } catch (error) {
    await database.$disconnect();
    if (process.env.CI) throw error;
    t.skip("PostgreSQL is not reachable");
    return;
  }

  try {
    const expectedNames = [
      "Nuestros rituales de cada mañana",
      "Un descanso de primera",
      "Una mesa para compartir",
      "Una noche de cultura",
      "Un televisor Samsung de 80 pulgadas para el novio",
      "Fondo para que el novio no pregunte qué hay para comer",
      "Fondo de emergencia para compras impulsivas",
      "Fondo para que la novia tenga siempre razón",
      "Suscripción vitalicia a Netflix (o hasta que suba el precio)",
      "Una Volkswagen Taos 0 km para la novia",
      "Un año de delivery para cuando no queramos cocinar",
      "Cocinando nuestros primeros recuerdos",
      "Una pausa para dos",
      "Nuestra historia en fotografías",
      "Nuestra luna de miel",
      "Una aventura durante nuestra luna de miel",
      "Una noche para nosotros",
      "Nuestro primer sofá",
      "Nuestra boda para siempre",
      "Una cama para toda la vida",
      "Una escapada de fin de semana",
    ];
    const gifts = await database.gift.findMany({
      where: {
        nameEs: { in: expectedNames },
      },
      orderBy: { displayOrder: "asc" },
    });

    assert.deepEqual(
      gifts.map((gift) => gift.nameEs),
      expectedNames,
    );
    assert.deepEqual(gifts.map((gift) => gift.imageUrl).sort(), Object.values(giftImages).sort());
    assert.ok(gifts.every((gift) => gift.nameEn && gift.descriptionEn));
    assert.equal(
      await database.gift.count({
        where: {
          id: {
            in: [
              "c000000000000000000000001",
              "c000000000000000000000002",
              "c000000000000000000000003",
            ],
          },
          isActive: true,
        },
      }),
      0,
    );
  } finally {
    await database.$disconnect();
  }
});

test("the test gift is seeded at one ARS and marked test-only", async (t) => {
  const database = new PrismaClient();
  try {
    await database.$connect();
  } catch (error) {
    await database.$disconnect();
    if (process.env.CI) throw error;
    t.skip("PostgreSQL is not reachable");
    return;
  }

  try {
    const testGift = await database.gift.findFirst({
      where: { nameEs: "Regalo de prueba (ARS 1)" },
    });
    assert.ok(testGift);
    assert.equal(testGift.price, 1);
    assert.equal(testGift.currency, "ARS");
    assert.equal(testGift.isTestOnly, true);
  } finally {
    await database.$disconnect();
  }
});

test("concurrent orders cannot reserve the final limited gift", async (t) => {
  const database = new PrismaClient();
  try {
    await database.$connect();
  } catch (error) {
    await database.$disconnect();
    if (process.env.CI) throw error;
    t.skip("PostgreSQL is not reachable");
    return;
  }

  let giftId: string | undefined;
  try {
    const suffix = randomUUID();
    const gift = await database.gift.create({
      data: {
        nameEs: `Concurrent test ${suffix}`,
        nameEn: `Concurrent test ${suffix}`,
        descriptionEs: "Integration test gift",
        descriptionEn: "Integration test gift",
        imageUrl: "/gifts.png",
        price: 1000,
        currency: "ARS",
        category: "integration-test",
        inventoryType: "LIMITED",
        initialQuantity: 1,
      },
    });
    giftId = gift.id;

    const app = createApp(database);
    const submitOrder = (guestName: string) =>
      supertest(app)
        .post("/api/orders")
        .send({
          giftId: gift.id,
          guestName,
          guestEmail: `${guestName.replace(" ", ".")}@example.com`,
        })
        .then((response) => response.status);
    const statuses = await Promise.all([submitOrder("Guest One"), submitOrder("Guest Two")]);

    assert.deepEqual(statuses.sort(), [201, 409]);
    assert.equal(await database.giftOrder.count({ where: { giftId } }), 1);
    assert.equal(await database.inventoryReservation.count({ where: { giftId } }), 1);
  } finally {
    if (giftId) {
      const orders = await database.giftOrder.findMany({
        where: { giftId },
        select: { id: true },
      });
      const orderIds = orders.map((order) => order.id);
      const payments = await database.payment.findMany({
        where: { orderId: { in: orderIds } },
        select: { id: true },
      });
      await database.paymentEvent.deleteMany({
        where: { paymentId: { in: payments.map((payment) => payment.id) } },
      });
      await database.payment.deleteMany({ where: { orderId: { in: orderIds } } });
      await database.inventoryReservation.deleteMany({ where: { giftId } });
      await database.giftOrder.deleteMany({ where: { giftId } });
      await database.gift.delete({ where: { id: giftId } });
    }
    await database.$disconnect();
  }
});
