import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import Footer from '@/components/layout/footer';
import Header from '@/components/layout/header';
import './globals.css';
import { Providers } from './providers';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://magnateks.store';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Magnateks Store - Shop Electronics, Fashion & More in Ghana',
    template: '%s | Magnateks Store',
  },
  description:
    "Ghana's premier online store for electronics, fashion, household essentials, and more. Shop with MTN MoMo, Vodafone Cash, and enjoy fast delivery.",
  keywords: [
    'Ghana online store',
    'electronics Ghana',
    'fashion Ghana',
    'MTN MoMo',
    'Vodafone Cash',
    'online shopping Ghana',
    'Magnateks',
  ],
  authors: [{ name: 'Magnateks Store' }],
  creator: 'Magnateks Store',
  publisher: 'Magnateks Store',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    locale: 'en_GH',
    url: 'https://magnateks.store',
    siteName: 'Magnateks Store',
    title: 'Magnateks Store - Shop Electronics, Fashion & More in Ghana',
    description:
      "Ghana's premier online store for electronics, fashion, household essentials, and more.",
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Magnateks Store',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Magnateks Store - Shop Electronics, Fashion & More in Ghana',
    description:
      "Ghana's premier online store for electronics, fashion, household essentials, and more.",
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${dmSans.variable} font-sans antialiased`}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
