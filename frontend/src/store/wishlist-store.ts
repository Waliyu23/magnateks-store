import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types';

interface WishlistState {
  products: Product[];
  addProduct: (product: Product) => void;
  removeProduct: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      products: [],

      addProduct: (product) => {
        set((state) => {
          if (state.products.some((p) => p._id === product._id)) {
            return state;
          }
          return { products: [...state.products, product] };
        });
      },

      removeProduct: (productId) => {
        set((state) => ({
          products: state.products.filter((p) => p._id !== productId),
        }));
      },

      isInWishlist: (productId) => {
        return get().products.some((p) => p._id === productId);
      },

      clearWishlist: () => set({ products: [] }),
    }),
    {
      name: 'magnateks-wishlist',
    }
  )
);
