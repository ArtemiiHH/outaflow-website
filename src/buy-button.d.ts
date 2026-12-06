declare module "@shopify/buy-button-js" {
  export interface BuyUI {
    createComponent(
      type: "product",
      config: Record<string, unknown>,
    ): Promise<object | undefined>;
    destroyComponent(type: "product", id: string): void;
  }
  const sdk: {
    buildClient(options: {
      domain: string;
      storefrontAccessToken: string;
    }): object;
    UI: { init(client: object): BuyUI };
  };
  export default sdk;
}
