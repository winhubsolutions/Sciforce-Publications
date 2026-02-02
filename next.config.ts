import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "canvas"],
  experimental: {
    // @ts-expect-error - outputFileTracingExcludes is valid but missing from types
    outputFileTracingExcludes: {
      "*": ["ojs-3.3.0-22/**/*", "./ojs-3.3.0-22/**/*", "**/*.sql", "*.sql"],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/admin/:path*",
        destination: "/site-admin/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
