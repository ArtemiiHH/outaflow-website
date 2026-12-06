# outaflow

React + Vite + TypeScript storefront with scheduled releases, a curated frontend catalog, Shopify hosted checkout and a server-side newsletter integration. The repository stores the supplied assets in `reference/`, not `references/`.

## Local development

```sh
npm install
cp .env.example .env.local
npm run dev
```

No drop is scheduled by default, so `/`, `/shop` and product URLs show Opening Soon. To inspect sample shop/product screens, set `VITE_PREVIEW_MODE=true` in `.env.local`, restart Vite, and visit `/shop`. Preview is ignored in production, never permits purchases, and explicitly labels the illustrative catalog. Use `npm run build` and `npm run preview` for a production build. `npm test` verifies schedule boundaries and newsletter behavior. `npx playwright test` runs browser checks against isolated test servers on ports 4173–4176 (install Chromium once with `npx playwright install chromium`).

## Shopify and Cloudflare

See [SHOPIFY_SETUP.md](SHOPIFY_SETUP.md) for product mapping, scheduled launches, Shopify checkout, subscriber consent, local Pages development and deployment.

## Assets

Supplied logo: `reference/outaflow-logo.png`, copied intact. CSS lifts its gray background for blending while preserving the actual logo geometry. Layout references are not shipped as store artwork. The four catalog entries use the supplied blue and black jacket and pants images in `public/images`. Each piece shows its front view in the grid, its back view on hover or keyboard focus, and both views in the product gallery. Product details, prices and Shopify variant IDs remain sample configuration pending launch setup. Manrope is self-hosted under its included SIL OFL license.

No real launch date, real catalog, private credentials or subscription provider settings were supplied. Those remain intentional configuration tasks.

API references: [Shopify Storefront cartCreate](https://shopify.dev/docs/api/storefront/latest/mutations/cartCreate), [customerCreate](https://shopify.dev/docs/api/admin-graphql/latest/mutations/customerCreate), [customerEmailMarketingConsentUpdate](https://shopify.dev/docs/api/admin-graphql/latest/mutations/customerEmailMarketingConsentUpdate).
