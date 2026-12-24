export const siteConfig = {
  name: "PixelMart",
  tagline: "Digital products from independent creators",
  description:
    "PixelMart is a multi-vendor digital marketplace where independent creators sell templates, plugins, design assets and more. Secure BDT checkout, instant downloads and creator dashboards.",
  navigation: [
    { label: "Explore", href: "/explore" },
    { label: "Become a seller", href: "/become-seller" },
    { label: "About", href: "/about" },
  ],
  footer: {
    marketplace: [
      { label: "Explore products", href: "/explore" },
      { label: "Become a seller", href: "/become-seller" },
      { label: "Your cart", href: "/cart" },
    ],
    company: [
      { label: "About PixelMart", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
  repositories: {
    client: "https://github.com/hridoycoders/pixelmart-client",
    server: "https://github.com/hridoycoders/pixelmart-server",
    docs: "https://github.com/hridoycoders/pixelmart-server/tree/master/docs",
  },
} as const;

export const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");
