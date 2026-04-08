import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/account/',
          '/api/',
          '/checkout/',
          '/*?*sort=',
          '/*?*page=',
        ],
      },
    ],
    sitemap: 'https://magnateks.store/sitemap.xml',
  };
}
