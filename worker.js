import { onRequest } from "./functions/api/subscribe.js";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === "/api/subscribe") {
      return onRequest({ request, env });
    }
    return env.ASSETS.fetch(request);
  },
};
