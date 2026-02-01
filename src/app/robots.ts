import { MetadataRoute } from 'next';
import { getBaseUrl } from "@/lib/domain-utils";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/dashboard/',
          '/api/',
          '/login',
          '/register',
          '/settings/'
        ]
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/admin/',
          '/dashboard/',
          '/api/',
          '/login',
          '/register',
          '/settings/'
        ]
      },
      {
        userAgent: 'Googlebot-Scholar',
        allow: '/',
        disallow: [
          '/admin/',
          '/dashboard/',
          '/api/',
          '/login',
          '/register',
          '/settings/'
        ]
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
