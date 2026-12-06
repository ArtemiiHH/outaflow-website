import { useEffect, useRef, useState } from "react";
import type { BuyUI } from "@shopify/buy-button-js";
import { domain, token } from "../lib/shopify";

let uiPromise: Promise<BuyUI> | undefined;
function loadUI() {
  return (uiPromise ??= import("@shopify/buy-button-js")
    .then(({ default: sdk }) =>
      sdk.UI.init(sdk.buildClient({ domain, storefrontAccessToken: token })),
    )
    .catch((error) => {
      uiPromise = undefined;
      throw error;
    }));
}

// Serialize product mounts across route changes, including in-flight SDK initialization.
let pending = Promise.resolve();
export default function ShopifyBuyButton({
  productId,
  onPrice,
}: {
  productId: string;
  onPrice: (price: { amount: string; currencyCode: string }) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let ui: BuyUI | undefined;
    setFailed(false);
    pending = pending
      .then(async () => {
        const library = await loadUI();
        if (cancelled || !host.current) return;
        const node = document.createElement("div");
        host.current.append(node);
        ui = library;
        const component = await ui.createComponent("product", {
          id: productId,
          node,
          options: {
            product: {
              iframe: false,
              buttonDestination: "checkout",
              events: {
                afterRender: (widget: {
                  selectedVariant?: {
                    priceV2?: { amount: string; currencyCode: string };
                  };
                }) => {
                  const price = widget.selectedVariant?.priceV2;
                  if (!cancelled && price)
                    onPrice({
                      amount: String(price.amount),
                      currencyCode: String(price.currencyCode),
                    });
                },
              },
              contents: {
                img: false,
                imgWithCarousel: false,
                title: false,
                price: false,
                description: false,
                options: true,
              },
              text: { button: "Buy now" },
              classes: { button: "buy-button" },
            },
            cart: { popup: false, startOpen: false },
            toggle: {
              sticky: false,
              contents: { count: false, icon: false, title: false },
            },
          },
        });
        if (!component) throw new Error("Product unavailable");
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      pending = pending.then(() => {
        ui?.destroyComponent("product", productId);
      });
    };
  }, [productId, attempt, onPrice]);
  return (
    <>
      <div className="shopify-controls" ref={host} />
      {failed && (
        <button
          className="text-button"
          onClick={() => setAttempt((n) => n + 1)}
        >
          Checkout unavailable. Retry
        </button>
      )}
    </>
  );
}
