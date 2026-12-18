export const siteConfig = {
  name: "PixelMart",
  tagline: "Multi-vendor digital product marketplace",
  description:
    "PixelMart is a multi-vendor digital product marketplace for creators and buyers. The Phase 1 infrastructure foundation is in place; marketplace features arrive in later phases.",
  navigation: [
    { label: "Overview", href: "/#overview" },
    { label: "Capabilities", href: "/#capabilities" },
    { label: "Phase 1", href: "/#phase-1" },
  ],
  repositories: {
    client: "https://github.com/hridoycoders/pixelmart-client",
    server: "https://github.com/hridoycoders/pixelmart-server",
    docs: "https://github.com/hridoycoders/pixelmart-server/tree/master/docs",
  },
} as const;

export const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");
