import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/subscribe.js";

const origin = "https://store.example";
const env = {
  SUBSCRIBE_ORIGINS: origin,
  SHOPIFY_STORE_DOMAIN: "test.myshopify.com",
  SHOPIFY_ADMIN_ACCESS_TOKEN: "test",
};
let ip = 0;
function submit(data, client = String(++ip)) {
  return onRequest({
    env,
    request: new Request(origin + "/api/subscribe", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        "CF-Connecting-IP": client,
      },
      body: JSON.stringify({
        email: "  A@example.com ",
        consent: true,
        ...data,
      }),
    }),
  });
}
test("create a normalized tagged customer once", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    const { variables } = JSON.parse(options.body);
    calls.push(variables);
    return Response.json({
      data:
        calls.length === 1
          ? { customerByIdentifier: null }
          : {
              customerCreate: { customer: { id: "customer" }, userErrors: [] },
            },
    });
  });
  assert.equal((await submit({})).status, 200);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].email, "a@example.com");
  assert.deepEqual(calls[1].input.tags, ["opening-soon"]);
  assert.equal(
    calls[1].input.emailMarketingConsent.marketingState,
    "SUBSCRIBED",
  );
});
test("existing opt-outs receive the tag without a consent mutation", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    calls.push(JSON.parse(options.body).query);
    return Response.json({
      data:
        calls.length === 1
          ? {
              customerByIdentifier: {
                id: "customer",
                defaultEmailAddress: { marketingState: "UNSUBSCRIBED" },
              },
            }
          : { tagsAdd: { userErrors: [] } },
    });
  });
  assert.equal((await submit({})).status, 200);
  assert.equal(calls.length, 2);
  assert.match(calls[1], /tagsAdd/);
});
test("reject missing consent, honeypots and bursts", async () => {
  assert.equal((await submit({ consent: false })).status, 400);
  for (let i = 0; i < 5; i++)
    assert.equal((await submit({ website: "bot" }, "burst")).status, 400);
  assert.equal((await submit({}, "burst")).status, 429);
});
