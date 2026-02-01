import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "canvas"],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**.placeholder.com',
      },
      // Add other common domains if needed, or use a broad pattern if user uploads to a specific CDN
    ],
  },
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
