import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "canvas"],
  experimental: {
    // @ts-expect-error - outputFileTracingExcludes is valid but missing from types
    outputFileTracingExcludes: {
      "*": [ "**/*.sql", "*.sql"],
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
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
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
