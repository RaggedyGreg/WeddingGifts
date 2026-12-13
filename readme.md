# Wedding Gifts

A bilingual, personalized wedding gift registry with Mercado Pago integration.

## WordPress hosting

For the requested WordPress-only host, use the compiled plugin package described in [the WordPress deployment guide](./wordpress-plugin/wedding-gifts-registry/README.md). It serves the React registry from a WordPress shortcode and creates/verifies payments server-side through Mercado Pago; Node.js, PostgreSQL, and Docker are not required on that host.

This hosting mode intentionally omits the in-app admin panel, local order history, and gifter messages. The gift catalog and site copy are bundled at build time. Mercado Pago is the source of truth for payments.

## 1. Project Overview

Wedding Gifts is a custom web application created for a single wedding event.

Its purpose is to allow wedding guests to browse a curated collection of gifts, choose an item, personalize it with their name and a message for the couple, and complete the payment through Mercado Pago.

The application records every gift, payment, guest name, and personalized message, while automatically managing the availability of limited-quantity gifts.

This is a single-event application, not a commercial SaaS platform.

The priority is to deliver a complete, polished, reliable, and easy-to-maintain application within a two-week development window.

### Core principles

- Simple architecture.
- Complete functionality.
- Elegant wedding-oriented design.
- Mobile-first experience.
- Secure payment processing.
- Reliable inventory management.
- Spanish and English localization.
- Minimal infrastructure and operational overhead.

---

## 2. Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Styled Components
- i18next / react-i18next
- React Hook Form
- Zod

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- Zod
- Mercado Pago SDK / API

### Database

- PostgreSQL

### Infrastructure

- Docker
- Docker Compose (local development)
- Git
- Environment variables
- GitHub Actions (basic CI)

### External integrations

- Mercado Pago Checkout Pro
- Email provider (SMTP or transactional email service)

Keep the architecture modular, but avoid unnecessary abstractions and dependencies.

---

## 3. Internationalization (i18n)

The website must support two languages:

- Spanish (Argentina): `es-AR`
- English: `en`

### Automatic language detection

On the first visit:

1. Detect the browser's preferred language using `navigator.languages` and `navigator.language`.
2. If the preferred language is Spanish, initialize `es-AR`.
3. If the preferred language is English, initialize `en`.
4. If the language is unsupported, default to `es-AR`.

The application must never depend on geolocation to determine the language.

### Manual language selection

Provide a visible language selector in the website header.

When the visitor manually changes the language:

- Update the interface immediately.
- Persist the selection in localStorage.
- Respect the manual selection on subsequent visits.
- Do not override an explicit user selection with automatic detection.

### Localization requirements

All user-facing content must be translated:

- Navigation.
- Landing page.
- Gift categories.
- Gift names and descriptions.
- Prices and currency labels.
- Availability information.
- Forms and validation errors.
- Payment instructions.
- Checkout status.
- Success and failure messages.
- Administrative interface.
- Email notifications.

Use translation dictionaries instead of hardcoded text.

Example structure:

src/
locales/
es-AR/
common.json
gifts.json
checkout.json
admin.json
en/
common.json
gifts.json
checkout.json
admin.json

Gift records should support localized names and descriptions.

Currency formatting must be locale-aware. The actual payment amount must always be stored as an integer amount in the currency's smallest unit, avoiding floating-point calculations.

The payment currency is configurable and must be consistent with the Mercado Pago account.

---

## 4. Functional Requirements

### 4.1 Public landing page

The landing page must include:

- Personalized wedding introduction.
- Names of the couple.
- Wedding date (configurable).
- Welcome message.
- Explanation of the gift registry.
- Gift catalog.
- Language selector.
- Footer with a personalized thank-you message.

The design must communicate warmth, elegance, simplicity, and intimacy.

### 4.2 Gift catalog

Each gift must contain:

- Unique ID.
- Localized name.
- Localized description.
- Image.
- Price.
- Category.
- Inventory type.
- Availability status.
- Display order.

Two inventory types are supported:

**Unlimited gifts**

- No stock restrictions.
- Multiple guests can purchase the same gift.
- Availability remains active until manually disabled.

**Limited gifts**

- Have a defined total quantity.
- Availability decreases when a payment is approved.
- Concurrent reservations must not allow overselling.
- Sold-out gifts remain visible but cannot be purchased.

Gift availability must be determined by the backend, never exclusively by frontend state.

### 4.3 Gift personalization

Before payment, the guest must complete:

- Name of the person or people giving the gift.
- Email address.
- Personalized message for the couple.

The guest must be able to review the gift and its price before proceeding.

All form data must be validated on both frontend and backend.

### 4.4 Checkout and payments

Use Mercado Pago Checkout Pro.

Payment flow:

1. Guest selects a gift.
2. Guest completes the personalization form.
3. Frontend submits the gift selection and personalization to the backend.
4. Backend validates gift availability and price.
5. Backend creates a pending order and a temporary inventory reservation when applicable.
6. Backend creates a [Mercado Pago Checkout Pro order](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/create-order) with its return URLs and stores the provider order ID.
7. Guest is redirected to Mercado Pago.
8. Mercado Pago processes the payment.
9. Mercado Pago sends a webhook to the backend.
10. Backend verifies the payment with Mercado Pago.
11. Backend updates the order and inventory.
12. Guest receives the corresponding confirmation screen.

Important:

- Never trust payment status sent by the frontend.
- Never expose Mercado Pago access tokens.
- Validate webhook authenticity.
- Make webhook processing idempotent.
- Verify payment amount and currency against the original order.
- Never mark a payment as successful based only on the redirect URL.
- Only approved payments finalize inventory consumption.
- Failed, cancelled, or expired payments must not consume inventory.
- Handle pending payments without releasing a valid reservation prematurely.

### Inventory reservation

Limited gifts require temporary reservations.

Implement transactional inventory operations to prevent overselling.

Reservations must:

- Have an expiration time.
- Reduce the available-to-reserve quantity.
- Be converted into completed purchases after payment approval.
- Be released after expiration or definitive payment failure.
- Be reconciled safely when payment notifications arrive late.

The expiration period must be configurable.

### 4.5 Payment confirmation

After confirmed payment:

- Display a personalized success page.
- Show the gift name.
- Show the giver's name.
- Display a thank-you message.
- Send an email notification to the couple.
- Send an email confirmation to the guest if an email address was provided.
- Record the transaction in the database.

If the payment remains pending, display an appropriate pending status instead of success.

### 4.6 Administrative panel

Provide a protected administrative section.

Authentication can use a single administrator account configured through secure environment variables.

The dashboard must include:

**Overview**

- Total approved gifts.
- Total collected amount.
- Pending payments.
- Limited gifts remaining.
- Recent transactions.

**Gift management**

- Create gifts.
- Edit gifts.
- Enable/disable gifts.
- Set prices.
- Upload or assign images.
- Configure unlimited or limited inventory.
- Set available quantities.
- Configure Spanish and English names and descriptions.
- Define display order.

**Gift history**

- Gift name.
- Giver's name.
- Personalized message.
- Payment amount.
- Payment status.
- Payment reference.

**Website text**

- Edit all visitor-facing website copy in Spanish and English, including the hero, registry, checkout, payment confirmation, footer, and browser tab title.
- Edit gift names and descriptions from gift management.
- Save changes to the database so they remain in place after API restarts.
- Administration controls remain fixed and are not part of the public copy editor.

After Checkout Pro returns to the site, the app checks the backend payment status and shows the editable thank-you dialog only after the payment is confirmed as approved. Pending payments remain clearly marked as pending.
- Transaction date.

**Inventory**

- Initial quantity.
- Reserved quantity.
- Purchased quantity.
- Available quantity.

The administrative interface does not need advanced roles, permissions, or user management.

---

## 5. Database Model

Use PostgreSQL and Prisma.

Suggested entities:

### Gift

- id
- nameEs
- nameEn
- descriptionEs
- descriptionEn
- imageUrl
- price
- currency
- category
- inventoryType (UNLIMITED / LIMITED)
- initialQuantity
- isActive
- displayOrder
- createdAt
- updatedAt

### GiftOrder

- id
- giftId
- guestName
- guestEmail (nullable for historical records; required for new orders)
- personalizedMessage
- amount
- currency
- status
- reservationExpiresAt
- createdAt
- updatedAt

### Payment

- id
- orderId
- provider
- externalPaymentId (nullable)
- externalPreferenceId (nullable; retained for historical Preferences API records)
- externalOrderId (nullable; Checkout Pro Orders API)
- amount
- currency
- status
- paymentMethod
- approvedAt (nullable)
- createdAt
- updatedAt

### InventoryReservation

- id
- giftId
- orderId
- quantity
- status
- expiresAt
- createdAt
- updatedAt

### PaymentEvent

- id
- paymentId
- externalEventId
- eventType
- payload
- processedAt
- createdAt

### AdminSession

- id
- tokenHash
- expiresAt
- createdAt

Use appropriate indexes, foreign keys, unique constraints, and database transactions.

The curated gift catalog and its image mapping are loaded by `npm run db:seed`; the seed is safe to rerun and archives the previous starter gifts without deleting gifts referenced by orders. Run it after `prisma migrate deploy` when setting up a database. Non-production seeds also include a one-ARS test gift, marked `isTestOnly`; production API routes exclude test-only gifts from catalogs, detail lookups, and order creation.

Never store raw card details or sensitive payment credentials.

Payment events must preserve enough information to audit payment state changes without exposing unnecessary personal or payment data.

---

## 6. API Structure

Use REST endpoints.

### Public endpoints

GET /api/gifts

GET /api/site-content

GET /api/gifts/:id

POST /api/orders

GET /api/orders/:id

GET /api/orders/:id/status

POST /api/payments/create-checkout

POST /api/payments/webhook

Payment endpoints are implemented in `backend/src/routes/payments.ts`. Mercado Pago REST API calls and webhook signature validation are isolated in `backend/src/services/mercadoPago.ts`.

### Admin endpoints

POST /api/admin/login

POST /api/admin/logout

GET /api/admin/dashboard

GET /api/admin/orders

GET /api/admin/gifts

POST /api/admin/gifts

PUT /api/admin/gifts/:id

PATCH /api/admin/gifts/:id/status

PUT /api/admin/site-content

PATCH /api/admin/gifts/:id/inventory

Use authentication middleware for every administrative endpoint.

Public endpoints must never expose guest messages or private transaction details.

---

## 7. Suggested Project Structure

wedding-gifts/
│
├── frontend/
│ ├── public/
│ └── src/
│ ├── assets/
│ ├── components/
│ ├── features/
│ │ ├── gifts/
│ │ ├── checkout/
│ │ └── admin/
│ ├── hooks/
│ ├── layouts/
│ ├── locales/
│ ├── pages/
│ ├── services/
│ ├── styles/
│ ├── types/
│ └── utils/
│
├── backend/
│ ├── prisma/
│ │ ├── schema.prisma
│ │ └── migrations/
│ └── src/
│ ├── config/
│ ├── middleware/
│ ├── modules/
│ │ ├── gifts/
│ │ ├── orders/
│ │ ├── payments/
│ │ ├── inventory/
│ │ ├── notifications/
│ │ └── admin/
│ ├── services/
│ ├── utils/
│ └── app.ts
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md

Adjust the structure when implementation needs justify it. Do not create empty abstraction layers.

---

## 8. Security Requirements

- Validate all incoming data.
- Keep secrets exclusively on the backend.
- Protect administrative routes.
- Use secure session cookies or equivalent secure authentication.
- Validate Mercado Pago webhook signatures.
- Verify payments through the Mercado Pago API.
- Implement idempotent payment processing.
- Prevent duplicate orders and inventory overselling.
- Apply rate limiting to sensitive endpoints.
- Restrict CORS to the deployed frontend.
- Avoid exposing personal information in public API responses.
- Use HTTPS in production.
- Keep production and development credentials separate.

---

## 9. Testing Requirements

The project must include:

### Unit tests

- Gift availability calculations.
- Price validation.
- Order creation.
- Inventory reservation and release.
- Payment status transitions.

### Integration tests

- Gift retrieval.
- Order creation.
- Checkout Pro Orders API creation and return URLs.
- Webhook verification.
- Payment confirmation.
- Inventory updates.

### End-to-end tests

- Browse gifts.
- Switch languages.
- Select a gift.
- Submit guest details.
- Initiate checkout.
- Display payment status.
- Access the administrative dashboard.

Test both unlimited and limited gifts.

Simulate concurrent purchases of the last available limited gift.

Never use real payments during automated tests.

### Running the automated tests

Run `npm test` for unit and API integration tests. These cover public gift responses, order validation and reservations, Checkout Pro Orders API creation, webhook signature and idempotency behavior, admin authentication, payment status transitions, and reservation reconciliation.

The PostgreSQL integration tests use a real database when `DATABASE_URL` is set. Run `npm run db:generate`, `npx prisma migrate deploy --schema=backend/prisma/schema.prisma`, and `npm run db:seed` first. The tests are skipped when no database URL is configured.

Run `npx playwright install chromium` once, then `npm run test:e2e` for browser tests covering the guest checkout handoff, language persistence, and administrator login. Payment provider calls are mocked; automated tests never make real charges.

GitHub Actions runs the unit/API suite and concurrent-inventory test against PostgreSQL, then runs the browser tests in Chromium.

For local checkout development, start PostgreSQL with `docker compose up -d postgres`, apply the migrations with `npm run db:migrate`, seed the catalog with `npm run db:seed`, and run the API with `npm run server`. The Vite app uses `VITE_API_URL` (default `http://localhost:3000`).

### Mercado Pago sandbox setup

1. In [Mercado Pago Developers](https://www.mercadopago.com.ar/developers/panel/app), select or create your application, open **Credentials**, and choose the **Test** environment. Copy its **Access Token**. Test tokens may start with `APP_USR`; don't identify the environment by token prefix.
2. In the ignored project-root `.env`, set `MERCADOPAGO_ACCESS_TOKEN` to that test token. The access token selects the environment; never use a production token for testing. Do not paste credentials into chat or commit them.
3. Restart the API with `npm run server`. The Orders API returns `checkout_url`, which the app uses directly. Return URLs follow Mercado Pago's [Checkout Pro Orders return URL configuration](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/web-integration/configure-back-urls).
4. For a test purchase, open a private/incognito browser window and sign in to Mercado Pago with the application's **test buyer** account, not a personal account or the test seller. The buyer and seller test accounts must be from the same country. Find the buyer username, password, email, and verification code under **Test accounts** in the developer panel. Set `MERCADOPAGO_TEST_BUYER_EMAIL` in the ignored project-root `.env` to that buyer's email. All non-production checkouts send this configured test email to Mercado Pago while keeping the guest's entered email only on the local order. Each attempt needs a new order.
5. To process payment webhooks locally, expose port `3000` through a temporary HTTPS tunnel. In the application's **Webhooks > Configure notifications** settings, enter the tunnel URL ending in `/api/payments/webhook`, select the **Test** URL and the **Orders** event, then save. Reveal/copy the generated signing secret into `MERCADOPAGO_WEBHOOK_SECRET` and restart the API. Mercado Pago cannot deliver webhooks to `localhost`.

Without a valid test access token, checkout returns an explicit configuration error. Without a webhook signing secret and reachable HTTPS callback, verified payment status updates cannot be tested. Never use production credentials for local testing.

---

## 10. Environment Variables

Development settings belong in the ignored root `.env` file; see `.env.example`.

For production, copy `.env.production.example` to `.env.production` on the server and fill in unique database/admin passwords and the live Mercado Pago access token and webhook secret. Keep this file private and out of version control. Production startup fails fast if required values are missing, the frontend origin is not HTTPS, the admin password is shorter than 20 characters, or the trusted proxy hop count is invalid.

Never paste credentials into chat or commit actual credentials.

---

## 11. Deployment

Production uses the self-hosted Docker Compose stack in `docker-compose.prod.yml`: PostgreSQL is private to the Compose network, the API is not published directly, and Caddy serves the static frontend and reverse-proxies `/api` over HTTPS. The development `docker-compose.yml` remains separate.

### Initial server setup

1. Point `tinymakers.com.ar` to the server and allow inbound TCP ports 80 and 443 (UDP 443 is optional for HTTP/3). Install Docker Engine and the Docker Compose plugin.
2. Deploy the application files, then create the server-only `.env.production` from `.env.production.example` and restrict it with `chmod 600 .env.production`. Generate a unique URL-safe PostgreSQL password (for example, `openssl rand -hex 32`), set a unique admin username and password of at least 20 characters, and enter the **production** Mercado Pago access token and webhook signing secret through the server's secure environment management. Do not copy values from the development `.env`.
3. Configure the production Mercado Pago webhook for the **Orders** event at `https://tinymakers.com.ar/api/payments/webhook`, using the corresponding signing secret.
4. Start PostgreSQL and apply migrations, then seed the catalog once on a new database:

   ```sh
   docker compose --env-file .env.production -f docker-compose.prod.yml run --rm api npm run db:migrate:deploy
   docker compose --env-file .env.production -f docker-compose.prod.yml run --rm api npm run db:seed
   ```

5. Build and start the services:

   ```sh
   docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
   ```

   Caddy obtains and renews the HTTPS certificate automatically. The API image does not run migrations or seed data at startup; apply migrations explicitly during releases, and do not reseed routine deployments because that can change the catalog.
6. Verify `https://tinymakers.com.ar/`, `/health`, and `/ready`. Configure encrypted, automated PostgreSQL backups and verify a restore before accepting real payments. Keep payment, order, and guest data available and access-restricted.

The app is prepared for this deployment topology, but a live launch still requires server/DNS access and production credentials. Do not use the test buyer or sandbox access token in production.

---

## 12. Development Timeline

Target: 14 days.

| Period     | Deliverables                                    |
| ---------- | ----------------------------------------------- |
| Days 1–2   | Setup, architecture, visual direction, database |
| Days 3–5   | Backend, gifts, orders, inventory               |
| Days 6–8   | Frontend, landing, catalog, localization        |
| Days 9–10  | Mercado Pago integration and webhooks           |
| Days 11–12 | Admin panel and notifications                   |
| Days 13–14 | Testing, deployment, production validation      |

Payment integration and inventory correctness take priority over decorative features.

---

## 13. Acceptance Criteria

The application is complete when:

- The landing page works on mobile and desktop.
- Spanish and English are fully implemented.
- The initial language follows browser preferences.
- Manual language selection persists.
- Gifts can be unlimited or limited.
- Guests can personalize gifts.
- Checkout works with Mercado Pago.
- Approved payments are confirmed by the backend.
- Limited inventory cannot be oversold.
- Failed and expired payments release inventory appropriately.
- Guest and couple notifications work.
- The administration panel is protected.
- Every transaction is traceable.
- The application is deployed and tested in production.

---

## 14. Instructions for Claude

Claude is the primary coding assistant for this project, working inside Visual Studio Code.

Follow these principles:

1. Read this README before implementing anything.
2. Inspect the existing repository before making changes.
3. Work incrementally, keeping the application runnable.
4. Implement complete features rather than disconnected examples.
5. Do not replace working code without understanding its purpose.
6. Keep TypeScript strict.
7. Follow the established architecture.
8. Use environment variables for configuration.
9. Write tests for critical business logic.
10. Never simulate successful production payments.
11. Document important implementation decisions.
12. Keep the application deployment-ready throughout development.

Do not build a SaaS platform.

Do not introduce unnecessary infrastructure.

The objective is a complete, elegant, reliable wedding gift website for one event, delivered within two weeks.
