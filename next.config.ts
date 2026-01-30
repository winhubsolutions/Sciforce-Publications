import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "canvas"],
  async redirects() {
    return [
      {
        source: '/admin/:path*',
        destination: '/site-admin/:path*',
        permanent: false,
      },
    ]
  },
};

export default nextConfig;
