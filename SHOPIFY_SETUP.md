# Connect outaflow to Shopify and Cloudflare

## 1. Publish products and get the public token

1. In Shopify Admin, open **Settings → Apps and sales channels → Shopify App Store**. Find Shopify’s **Buy Button** channel, install it, and open it.
2. In **Products**, open each launch item, set its status to **Active**, configure sizes, prices, inventory and locations, and select **Buy Button** under **Publishing**. Save.
3. In **Buy Button → Create a Buy Button → Product Buy Button**, select a published product and **All variants**. Continue to **Copy code**. Read the shop domain and public `storefrontAccessToken` from the generated client configuration. The app already renders the widget.
4. Set `VITE_SHOPIFY_STORE_DOMAIN` to the canonical shop hostname and `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN` to that public token. The channel-issued token supplies Storefront product and cart access. Set `VITE_PRIVACY_POLICY_URL` to the published policy URL, or publish your Shopify privacy policy at the store’s standard policies path.

[Shopify Buy Button setup](https://help.shopify.com/en/manual/online-sales-channels/buy-button/create-buy-button) · [SDK reference](https://shopify.github.io/buy-button-js/)

## 2. Map the clothing catalog

Copy the numeric ID after `/products/` in each Shopify Admin product URL, or the product component’s ID from the generated embed. In `src/config/shopifyProducts.ts`, enter the ID as a string beside the matching slug. Each page presents one editorial product. Map each color page to the corresponding Shopify product with its intended size variants. A Shopify product with both colors exposes both in the selector.

Update the matching entry in `src/config/catalog.ts` with verified copy and set its sample flag to false. For additional products add a catalog entry, its slug-to-ID mapping and the slug in the intended release in `src/config/drops.ts`. Preserve the real release dates. An empty schedule displays Opening Soon. Test purchases require an active test drop in a separate preview build. Development sample mode disables buying.

## 3. Authorize the subscription function

For a store owned by the same organization as the app, open **Shopify Dev Dashboard → Apps → Create app**. Choose the organization owning the store. Create a version with Admin API scopes `read_customers` and `write_customers`. Enable any required protected customer data access for customer email, release the version, and install it on the target store. In the app settings, obtain the client ID and client secret. The function exchanges them at the store’s token endpoint and renews the token based on its expiry. Alternatively, an existing installed app with a valid durable Admin token and these permissions can use the token option below.

The form records explicit single opt-in. Existing unsubscribed, invalid, redacted and pending addresses retain their marketing state. Open **Shopify Admin → Customers**, filter by tag **opening-soon** and **Email subscription status → Subscribed** to see sendable subscribers. Tag membership alone also includes requests from people whose preferences were preserved.

[Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/client-credentials-grant) · [Customer lookup](https://shopify.dev/docs/api/admin-graphql/latest/queries/customerByIdentifier) · [Marketing consent](https://shopify.dev/docs/api/admin-graphql/latest/mutations/customerEmailMarketingConsentUpdate)

## 4. Configure the existing Cloudflare project

**Workers with static assets (current deployment).** In the existing Worker, open Settings → Build → Build variables and secrets. Set the public Vite values from step 1. Use build command `npm run build` and deploy command `npx wrangler deploy --config wrangler.worker.json --name YOUR_EXISTING_WORKER_NAME`, substituting the exact dashboard name. Deploy the updated repository. Then open Settings → Variables and Secrets, add the runtime values in the table below, encrypt the Admin token or client secret, and deploy the settings. Keep the existing domain. For local testing use `npx wrangler dev --config wrangler.worker.json --port 8788` after building.

**Pages deployment alternative**

In **Workers & Pages → your existing Pages project → Settings → Variables and Secrets**, choose Production or Preview. Set the three public Vite values from step 1 before building. Add these function settings separately, with the credential values encrypted as secrets.

| Worker variable | Value |
|---|---|
| SHOPIFY_STORE_DOMAIN | Same canonical shop hostname |
| SHOPIFY_API_VERSION | 2026-10 |
| SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET | Installed same-organization app credentials |
| SHOPIFY_ADMIN_ACCESS_TOKEN | Alternative durable Admin token. Leave empty when using client credentials |
| SUBSCRIBE_ORIGINS | Exact allowed website origins, comma-separated, including scheme and no trailing slash |

Use a separate test store and an explicit preview origin for Preview. Under the custom domain’s Cloudflare security rules, create a rate limiting rule matching POST requests to `/api/subscribe`, counting by IP and blocking excess requests (for example five per minute, or the interval available on your plan). The function also enforces a five-request per-minute burst limit per IP per running instance, a small body limit and a honeypot. Only Shopify stores subscriber records.

The repository uses Pages file-based routing for this endpoint. Keep the existing Pages project and DNS settings. Build from the repository root with `npm run build`, output directory `dist`. Use the current Git deployment workflow and redeploy after changing variables. For an existing direct-upload project run `npm run build` then `npx wrangler pages deploy dist --project-name YOUR_EXISTING_PROJECT` from the root with build-time variables set locally.

[Pages Functions deployment](https://developers.cloudflare.com/pages/functions/get-started/) · [Pages secrets](https://developers.cloudflare.com/pages/functions/bindings/)

## 5. Verify before opening sales

1. Locally use Node 22.12+, `npm ci`, copy the missing settings from `.env.example` into `.env.local`, and copy `.dev.vars.example` to `.dev.vars`. Enter test store credentials. Run `npm run build` and `npx wrangler pages dev dist --port 8788` from the repo root. Visit http://localhost:8788 using the exact origin in SUBSCRIBE_ORIGINS.
2. During Opening Soon, submit a fresh controlled address with consent. Confirm one Shopify customer, the opening-soon tag and Subscribed status. Repeat with the same address, then an unsubscribed test customer. Verify one customer per email and that the previous unsubscribe preference survives.
3. In the test store, configure **Settings → Payments**, **Shipping and delivery**, **Taxes and duties**, markets and customer notifications. Activate the payment provider and complete its business and payout setup. For Shopify Payments use **Manage → Enable test mode**. Use an active test drop and confirm each size, sold-out selection, price and the selected checkout line. Complete a successful and a declined test payment. Check totals, discounts, shipping, inventory, order status and the confirmation email.
4. Complete production payment setup and turn off test mode before live sales. Verify the production signup on your custom domain. Shopify controls hosted checkout, orders and receipts.

[Testing Shopify Payments](https://help.shopify.com/en/manual/payments/shopify-payments/testing-shopify-payments)
