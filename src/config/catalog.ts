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
const setImages = {
  "black-tracksuit": ["black-jacket", "black-pants"],
  "blue-tracksuit": ["blue-jacket", "blue-pants"],
};
function product(
  slug: string,
  name: string,
  color: string,
  price: number,
  description: string,
  fabric: string,
): Product {
  const pieces = setImages[slug as keyof typeof setImages] ?? [slug];
  return {
    slug,
    name,
    color,
    price,
    currency: "EUR",
    description,
    images: pieces.flatMap((piece) =>
      ["front", "back"].map((view) => ({
        src: `/images/${piece}-${view}.png`,
        alt: `${color} ${piece.split("-")[1]}, ${view} view`,
      })),
    ),
    sections: [{ title: "Product details", content: fabric }],
    variants: ["S", "M", "L", "XL"].map((size) => ({
      size,
      color,
      merchandiseId: "",
    })),
    sample: false,
  };
}
const nylon = "240gsm nylon.";
const cotton = "400gsm heavyweight fabric. 80% cotton, 20% polyester.";
export const catalog = [
  product(
    "blue-jacket",
    "Nylon Track Jacket",
    "Navy/Red",
    65,
    "Hooded navy jacket with curved red panels, white lower side panels and a silver-tone zip.",
    nylon,
  ),
  product(
    "blue-pants",
    "Nylon Track Pants",
    "Navy/Red",
    55,
    "Relaxed wide-leg track pants with red side stripes and a white drawstring.",
    nylon,
  ),
  product(
    "black-jacket",
    "Zip Hoodie",
    "Black/Grey",
    70,
    "Black zip-up hoodie with grey raglan panels, a grey-lined hood and ribbed cuffs and hem.",
    cotton,
  ),
  product(
    "black-pants",
    "Wide-Leg Track Pants",
    "Black/Grey",
    60,
    "Wide-leg track pants with grey flared panels, a drawstring waistband and side and back pockets.",
    cotton,
  ),
  product(
    "blue-tracksuit",
    "Nylon Tracksuit",
    "Navy/Red",
    115,
    "Hooded track jacket and matching wide-leg track pants in navy with red accents.",
    nylon,
  ),
  product(
    "black-tracksuit",
    "Tracksuit",
    "Black/Grey",
    120,
    "Black and grey zip-up hoodie and matching wide-leg track pants.",
    cotton,
  ),
];
