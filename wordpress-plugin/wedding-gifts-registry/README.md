# WordPress deployment

This package runs the registry on standard PHP-based WordPress hosting. It does not require the Node API, PostgreSQL, or Docker.

## Install

1. If building from source, create the distributable from the project root with `npm run build:wordpress`. This creates `wedding-gifts-registry.zip`.
2. Upload `wedding-gifts-registry.zip` from the project root in **WordPress Admin → Plugins → Add New → Upload Plugin**. Do not extract it into `public_html/wedding-gifts`; WordPress installs it under `wp-content/plugins`.
3. Activate **Wedding Gifts Registry**.
4. Create or edit the `/wedding-gifts` page, add `[wedding_gifts_registry]` to its content, and choose a full-width or blank page template if the theme provides one.
5. In **Settings → Wedding Gifts Registry**, enter the Mercado Pago **production Access Token** and save.

Only the Access Token is used. Do not put credentials in the plugin files, page content, or frontend. The Access Token is saved in the site's protected WordPress options and is only used by server-side PHP requests.

## Extracting the frontend into `/public_html/wedding-gifts`

If the plugin is already installed and active, run `npm run build:wordpress` and use `wedding-gifts-frontend.zip`. All files, including the CSS and JavaScript, are at the archive root, so extract it directly inside `/public_html/wedding-gifts` (the folder should contain `index.html`, `index-*.js`, and `index-*.css`). This creates the `/wedding-gifts/` page without a WordPress shortcode. Do not extract the plugin ZIP there.

## Important behavior

- The gift catalog and site copy are bundled with the frontend; edit source and rebuild to change them.
- A temporary ARS 1 test gift is currently visible for a real production checkout test; remove it from the plugin catalog after testing.
- The in-app admin panel, local order history, and collection of giver names/messages are disabled in this hosting build. The guest email is sent to Mercado Pago as the payer email.
- Checkout orders and payment status are handled by Mercado Pago. The return page verifies the order directly with Mercado Pago before showing the thank-you confirmation.
- No local gift-order records or webhook secret are required. Mercado Pago remains the source of truth for payments.
- The hosting plan must allow custom plugins and outbound HTTPS requests to `api.mercadopago.com`.
- Use an HTTPS WordPress site. A production Access Token is required before checkout can be created.
