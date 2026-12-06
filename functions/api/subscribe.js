// A short per-isolate burst limit also works in local Pages development.
// Use the zone rate limiting rule documented in SHOPIFY_SETUP.md across isolates.
const bursts = new Map();
let windowEnds = 0;
function allowed(ip) {
  if (Date.now() >= windowEnds) {
    bursts.clear();
    windowEnds = Date.now() + 60000;
  }
  const count = bursts.get(ip) || 0;
  if (count >= 5 || (!count && bursts.size >= 10000)) return false;
  bursts.set(ip, count + 1);
  return true;
}

let cached;
async function adminToken(env) {
  if (env.SHOPIFY_ADMIN_ACCESS_TOKEN) return env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  const key = env.SHOPIFY_STORE_DOMAIN + ":" + env.SHOPIFY_CLIENT_ID;
  if (cached?.key === key && cached.until > Date.now()) return cached.token;
  const response = await fetch(
    `https://${env.SHOPIFY_STORE_DOMAIN}/admin/oauth/access_token`,
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: env.SHOPIFY_CLIENT_ID,
        client_secret: env.SHOPIFY_CLIENT_SECRET,
      }),
    },
  );
  const result = await response.json();
  if (!response.ok || !result.access_token)
    throw new Error("Authentication failed");
  cached = {
    key,
    token: result.access_token,
    until: Date.now() + (result.expires_in - 60) * 1000,
  };
  return cached.token;
}

export async function onRequest({ request, env }) {
  const reply = (status) =>
    Response.json(
      { success: status === 200 },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
          ...(status === 405 ? { Allow: "POST" } : {}),
        },
      },
    );
  if (request.method !== "POST") return reply(405);
  const origin = request.headers.get("Origin");
  if (
    origin !== new URL(request.url).origin ||
    !env.SUBSCRIBE_ORIGINS?.split(",")
      .map((x) => x.trim())
      .includes(origin)
  )
    return reply(403);
  if (!allowed(request.headers.get("CF-Connecting-IP") || "local"))
    return reply(429);
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json")
    return reply(415);
  if (!request.body) return reply(400);
  const reader = request.body.getReader();
  let body;
  try {
    const bytes = new Uint8Array(2048);
    let offset = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) {
        await reader.cancel();
        return reply(413);
      }
      bytes.set(value, offset);
      offset += value.length;
    }
    body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)));
  } catch {
    return reply(400);
  }
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    body?.website ||
    body?.consent !== true ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    return reply(400);
  if (
    !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(env.SHOPIFY_STORE_DOMAIN) ||
    !(
      env.SHOPIFY_ADMIN_ACCESS_TOKEN ||
      (env.SHOPIFY_CLIENT_ID && env.SHOPIFY_CLIENT_SECRET)
    )
  )
    return reply(503);
  try {
    const token = await adminToken(env);
    async function graphql(query, variables) {
      const res = await fetch(
        `https://${env.SHOPIFY_STORE_DOMAIN}/admin/api/${env.SHOPIFY_API_VERSION || "2026-10"}/graphql.json`,
        {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(8000),
          headers: {
            "Content-Type": "application/json",
            "X-Shopify-Access-Token": token,
          },
          body: JSON.stringify({ query, variables }),
        },
      );
      const result = await res.json();
      if (!res.ok || result.errors?.length || !result.data)
        throw new Error("Shopify unavailable");
      return result.data;
    }
    const lookup = async () =>
      (
        await graphql(
          "query Find($email:String!){customerByIdentifier(identifier:{emailAddress:$email}){id defaultEmailAddress{marketingState}}}",
          { email },
        )
      ).customerByIdentifier;
    let customer = await lookup();
    const consent = {
      marketingState: "SUBSCRIBED",
      marketingOptInLevel: "SINGLE_OPT_IN",
      consentUpdatedAt: new Date().toISOString(),
    };
    if (!customer) {
      const { customerCreate } = await graphql(
        "mutation Create($input:CustomerInput!){customerCreate(input:$input){customer{id} userErrors{message}}}",
        {
          input: {
            email,
            tags: ["opening-soon"],
            emailMarketingConsent: consent,
          },
        },
      );
      if (customerCreate.customer && !customerCreate.userErrors.length)
        return reply(200);
      customer = await lookup(); // Another request may have created this address.
      if (!customer) return reply(502);
    }
    if (customer.defaultEmailAddress?.marketingState === "NOT_SUBSCRIBED") {
      const { customerEmailMarketingConsentUpdate } = await graphql(
        "mutation Consent($input:CustomerEmailMarketingConsentUpdateInput!){customerEmailMarketingConsentUpdate(input:$input){userErrors{message}}}",
        { input: { customerId: customer.id, emailMarketingConsent: consent } },
      );
      if (customerEmailMarketingConsentUpdate.userErrors.length)
        return reply(502);
    }
    const { tagsAdd } = await graphql(
      'mutation Tag($id:ID!){tagsAdd(id:$id,tags:["opening-soon"]){userErrors{message}}}',
      { id: customer.id },
    );
    return reply(tagsAdd.userErrors.length ? 502 : 200);
  } catch {
    return reply(502);
  }
}
