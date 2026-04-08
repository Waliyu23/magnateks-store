'use client';

import Head from 'next/head';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  productData?: {
    name: string;
    price: number;
    currency: string;
    availability: 'InStock' | 'OutOfStock';
    image: string;
    description: string;
    sku?: string;
    brand?: string;
  };
  noindex?: boolean;
}

const SITE_NAME = 'Magnateks Store';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://magnateks.store';
const DEFAULT_DESCRIPTION =
  'Shop the best electronics, fashion, and household items in Ghana. Fast delivery, secure payments with Mobile Money, and great prices.';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-image.jpg`;

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  productData,
  noindex = false,
}: SEOProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const canonicalUrl = canonical || SITE_URL;

  const productStructuredData = productData
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: productData.name,
        description: productData.description,
        image: productData.image,
        sku: productData.sku,
        brand: {
          '@type': 'Brand',
          name: productData.brand || SITE_NAME,
        },
        offers: {
          '@type': 'Offer',
          price: productData.price,
          priceCurrency: productData.currency,
          availability: `https://schema.org/${productData.availability}`,
          url: canonicalUrl,
        },
      }
    : null;

  const organizationStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.svg`,
    sameAs: [
      'https://facebook.com/magnateks',
      'https://twitter.com/magnateks',
      'https://instagram.com/magnateks',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+233-XX-XXX-XXXX',
      contactType: 'customer service',
      areaServed: 'GH',
      availableLanguage: 'English',
    },
  };

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="en_GH" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@magnateks" />

      <meta name="format-detection" content="telephone=no" />
      <meta name="theme-color" content="#FF6B35" />

      {productStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productStructuredData),
          }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
    </Head>
  );
}

export default SEO;
