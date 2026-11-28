import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        // The store's canonical domain is cozyglowhome.com. Never
        // share or link the Vercel subdomain — redirect it here so
        // any old vercel.app link lands on the real domain.
        source: "/:path*",
        has: [{ type: "host", value: "cozyglow-christmas-store.vercel.app" }],
        destination: "https://cozyglowhome.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
