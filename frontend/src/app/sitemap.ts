import type { MetadataRoute } from 'next';

interface ProductItem {
  slug?: string;
  updatedAt?: string;
}

interface CategoryItem {
  slug?: string;
  updatedAt?: string;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://magnateks.store';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: 'daily',
      priority: 1,
      lastModified: now,
    },
    {
      url: `${SITE_URL}/products`,
      changeFrequency: 'daily',
      priority: 0.9,
      lastModified: now,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.7,
      lastModified: now,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: 'monthly',
      priority: 0.7,
      lastModified: now,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: 'monthly',
      priority: 0.5,
      lastModified: now,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: 'monthly',
      priority: 0.5,
      lastModified: now,
    },
  ];

  try {
    const [productsRes, categoriesRes] = await Promise.all([
      fetch(`${API_URL}/products?limit=1000`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/categories`, { next: { revalidate: 3600 } }),
    ]);

    const productsJson = (await productsRes.json()) as { data?: ProductItem[] };
    const categoriesJson = (await categoriesRes.json()) as { data?: CategoryItem[] };

    const products = Array.isArray(productsJson.data) ? productsJson.data : [];
    const categories = Array.isArray(categoriesJson.data) ? categoriesJson.data : [];

    const categoryEntries: MetadataRoute.Sitemap = categories
      .filter((category) => Boolean(category.slug))
      .map((category) => ({
        url: `${SITE_URL}/categories/${category.slug}`,
        changeFrequency: 'weekly',
        priority: 0.8,
        lastModified: category.updatedAt ? new Date(category.updatedAt) : now,
      }));

    const productEntries: MetadataRoute.Sitemap = products
      .filter((product) => Boolean(product.slug))
      .map((product) => ({
        url: `${SITE_URL}/products/${product.slug}`,
        changeFrequency: 'weekly',
        priority: 0.7,
        lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      }));

    return [...staticPages, ...categoryEntries, ...productEntries];
  } catch {
    return staticPages;
  }
}
