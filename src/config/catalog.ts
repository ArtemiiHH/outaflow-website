export type Variant = { size: string; color: string; merchandiseId: string };
export type Product = {
  slug: string;
  name: string;
  color: string;
  price: number;
  currency: string;
  images: { src: string; alt: string }[];
  description: string;
  sections: { title: string; content: string }[];
  variants: Variant[];
  sample: boolean;
};
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const product = (
  slug: string,
  name: string,
  color: string,
  price: number,
): Product => ({
  slug,
  name,
  color,
  price,
  currency: "EUR",
  images: [
    {
      src: `/images/${slug}-front.png`,
      alt: `Front view of the ${color.toLowerCase()} ${name.toLowerCase()}`,
    },
    {
      src: `/images/${slug}-back.png`,
      alt: `Back view of the ${color.toLowerCase()} ${name.toLowerCase()}`,
    },
  ],
  description:
    "An everyday silhouette, with room to move. This is a sample product for storefront preview; final materials and fit will be confirmed before release.",
  sections: [
    {
      title: "Product details",
      content:
        "Sample presentation only. Replace with verified composition, construction and fit information before launch.",
    },
    {
      title: "Sizing",
      content:
        "Sample sizes XS–XXL. Add garment measurements and your verified size guide before release.",
    },
    {
      title: "Shipping",
      content:
        "Shipping destinations, rates and delivery estimates will be confirmed at launch and calculated by Shopify at checkout.",
    },
    {
      title: "Care",
      content:
        "Follow the care instructions on the finished garment. Product-specific care guidance will be added before release.",
    },
  ],
  variants: sizes.map((size) => ({ size, color, merchandiseId: "" })),
  sample: true,
});
export const catalog: Product[] = [
  product("blue-jacket", "Jacket", "Blue", 165),
  product("blue-pants", "Pants", "Blue", 95),
  product("black-jacket", "Jacket", "Black", 165),
  product("black-pants", "Pants", "Black", 95),
];
