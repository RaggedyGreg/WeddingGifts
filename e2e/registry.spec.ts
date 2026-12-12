import { expect, test } from "@playwright/test";

const gift = {
  id: "cm12345678901234567890123",
  names: { "es-AR": "Vajilla artesanal", en: "Handmade dinnerware" },
  descriptions: {
    "es-AR": "Cerámica para nuestra mesa.",
    en: "Handmade ceramics for our table.",
  },
  imageUrl: "/gifts.png",
  price: 85000,
  currency: "ARS",
  category: "home",
  inventoryType: "LIMITED",
  availability: 1,
  isActive: true,
  isTestOnly: false,
  displayOrder: 1,
};

test.beforeEach(async ({ page }) => {
  await page.route("http://localhost:3000/api/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/api/gifts" && route.request().method() === "GET") {
      await route.fulfill({ json: [gift] });
      return;
    }
    if (pathname === "/api/orders" && route.request().method() === "POST") {
      await route.fulfill({ status: 201, json: { id: gift.id, status: "PENDING" } });
      return;
    }
    if (pathname === "/api/payments/create-checkout") {
      await route.fulfill({
        json: { checkoutUrl: `http://127.0.0.1:4173/mock-checkout?order=${gift.id}` },
      });
      return;
    }
    if (pathname === "/api/admin/login") {
      await route.fulfill({ json: { ok: true } });
      return;
    }
    await route.fulfill({ status: 404, json: { error: "Not found" } });
  });
  await page.route("http://127.0.0.1:4173/mock-checkout**", async (route) => {
    await route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Checkout test</title><h1>Mock checkout</h1>",
    });
  });
});

test("guest can browse, personalize a gift, and begin the checkout redirect", async ({ page }) => {
  let submittedOrder: Record<string, string> | undefined;
  await page.route("http://localhost:3000/api/orders", async (route) => {
    submittedOrder = route.request().postDataJSON() as Record<string, string>;
    await route.fulfill({ status: 201, json: { id: gift.id, status: "PENDING" } });
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Nuestra lista de regalos" })).toBeVisible();
  await expect(page.getByRole("img", { name: gift.names["es-AR"] })).toHaveAttribute(
    "src",
    gift.imageUrl,
  );
  await page.getByRole("button", { name: "Regalar" }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByLabel("Tu nombre").fill("Taylor Guest");
  await page.getByLabel("Correo electrónico").fill("taylor@example.com");
  await page.getByLabel("Mensaje para la pareja").fill("¡Felicidades!");
  await page.getByRole("button", { name: "Continuar al pago" }).click();

  await expect(page).toHaveURL(new RegExp(`/mock-checkout\\?order=${gift.id}`));
  await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
  expect(submittedOrder).toEqual({
    giftId: gift.id,
    guestName: "Taylor Guest",
    guestEmail: "taylor@example.com",
    personalizedMessage: "¡Felicidades!",
  });
});

test("guest name and email are required before order submission", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Regalar" }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();

  const nameInput = page.getByLabel("Tu nombre");
  const emailInput = page.getByLabel("Correo electrónico");
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(nameInput).toBeFocused();

  await nameInput.fill("Taylor Guest");
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await expect(emailInput).toBeFocused();
});

test("test-only gifts explain the Mercado Pago test buyer requirements", async ({ page }) => {
  const testGift = {
    ...gift,
    names: { "es-AR": "Regalo de prueba (ARS 1)", en: "Test gift (ARS 1)" },
    isTestOnly: true,
  };
  await page.route("http://localhost:3000/api/gifts", (route) =>
    route.fulfill({ json: [testGift] }),
  );

  await page.goto("/");
  await page.getByRole("button", { name: "Regalar" }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();

  const sandboxNote = page.getByRole("note");
  await expect(sandboxNote).toBeVisible();
  await expect(sandboxNote).toContainText("cuenta compradora de prueba argentina");
});

test("checkout API errors are visible and leave the guest form available", async ({ page }) => {
  await page.route("http://localhost:3000/api/orders", (route) =>
    route.fulfill({ status: 409, json: { error: "Gift sold out" } }),
  );

  await page.goto("/");
  await page.getByRole("button", { name: "Regalar" }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByLabel("Tu nombre").fill("Taylor Guest");
  await page.getByLabel("Correo electrónico").fill("taylor@example.com");
  await page.getByRole("button", { name: "Continuar al pago" }).click();

  await expect(page.getByRole("alert")).toContainText("Gift sold out");
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Taylor Guest");
});

test("manual language selection persists after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("heading", { name: "Our gift registry" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Our gift registry" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("administrator can reach the protected dashboard after login", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Administración" }).click();
  await page.getByLabel("Usuario").fill("admin");
  await page.getByLabel("Contraseña").fill("test-password");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByText("Administración protegida")).toBeVisible();
});
