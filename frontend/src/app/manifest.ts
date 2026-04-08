import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Magnateks Store',
    short_name: 'Magnateks',
    description: 'Shop the best electronics, fashion, and household items in Ghana',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#FF6B35',
    orientation: 'portrait',
    categories: ['shopping', 'lifestyle'],
    icons: [
      {
        src: '/icons/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Products',
        short_name: 'Shop',
        description: 'Browse all products',
        url: '/products',
        icons: [{ src: '/icons/shop.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
      {
        name: 'Cart',
        short_name: 'Cart',
        description: 'View shopping cart',
        url: '/cart',
        icons: [{ src: '/icons/cart.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
      {
        name: 'Account',
        short_name: 'Account',
        description: 'My account',
        url: '/account',
        icons: [{ src: '/icons/user.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
    ],
  };
}
