import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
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
    const expectedGifts = [
      { slug: "nuestros-rituales-de-cada-manana", name: "Nuestros rituales de cada mañana" },
      { slug: "televisor-samsung-80-para-el-novio", name: "Un televisor Samsung de 80 pulgadas para el novio" },
      { slug: "una-noche-de-cultura", name: "Una noche de cultura" },
      { slug: "nuestra-historia-en-fotografias", name: "Nuestra historia en fotografías" },
      { slug: "mesitas-de-noche-para-toda-la-vida", name: "Mesitas de noche para toda la vida" },
      { slug: "nuestro-primer-sofa", name: "Nuestro primer sofá" },
      { slug: "nuestra-boda-para-siempre", name: "Nuestra boda para siempre" },
      { slug: "una-cama-para-toda-la-vida", name: "Una cama para toda la vida" },
      { slug: "una-escapada-de-fin-de-semana", name: "Una escapada de fin de semana" },
      { slug: "nuestra-luna-de-miel", name: "Nuestra luna de miel" },
    ];
    const expectedNames = expectedGifts.map(({ name }) => name);
    const expectedSlugs = expectedGifts.map(({ slug }) => slug);
    const expectedImages = expectedSlugs.map((slug) => giftImages[slug]).sort();
    const retiredGiftIds = Object.keys(giftImages)
      .filter((slug) => !expectedSlugs.includes(slug))
      .map((slug) => {
        const digest = createHash("sha256").update(`wedding-gift:${slug}`).digest("hex");
        return `c${digest.slice(0, 24)}`;
      });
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
    assert.deepEqual(gifts.map((gift) => gift.imageUrl).sort(), expectedImages);
    assert.ok(gifts.every((gift) => gift.isActive));
    assert.ok(gifts.every((gift) => gift.nameEn && gift.descriptionEn));
    assert.equal(
      await database.gift.count({ where: { id: { in: retiredGiftIds }, isActive: true } }),
      0,
    );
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
