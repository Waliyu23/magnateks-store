import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProductStockLimit } from '@/lib/cart';
import { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  addItem: (product: Product, quantity?: number, variant?: CartItem['variant']) => void;
  removeItem: (productId: string, variantSku?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantSku?: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getTotal: () => number;
  getItem: (productId: string, variantSku?: string) => CartItem | undefined;
  getItemStockLimit: (productId: string, variantSku?: string) => number;
  setDrawerOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      addItem: (product, quantity = 1, variant) => {
        set((state) => {
          const stockLimit = getProductStockLimit(product, variant?.sku);
          if (stockLimit <= 0) {
            return state;
          }

          const existingItemIndex = state.items.findIndex(
            (item) =>
              item.product._id === product._id &&
              (!variant || item.variant?.sku === variant?.sku)
          );

          if (existingItemIndex > -1) {
            const newItems = [...state.items];
            const currentQuantity = newItems[existingItemIndex].quantity;
            const nextQuantity = Math.min(stockLimit, currentQuantity + quantity);
            newItems[existingItemIndex].quantity = nextQuantity;
            return { items: newItems };
          }

          const normalizedQuantity = Math.min(Math.max(quantity, 1), stockLimit);

          return {
            items: [...state.items, { product, quantity: normalizedQuantity, variant }],
          };
        });
      },

      removeItem: (productId, variantSku) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(item.product._id === productId && (!variantSku || item.variant?.sku === variantSku))
          ),
        }));
      },

      updateQuantity: (productId, quantity, variantSku) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantSku);
          return;
        }

        set((state) => {
          const newItems = state.items.reduce<CartItem[]>((acc, item) => {
            const isTargetItem =
              item.product._id === productId && (!variantSku || item.variant?.sku === variantSku);
            if (!isTargetItem) {
              acc.push(item);
              return acc;
            }

            const stockLimit = getProductStockLimit(item.product, item.variant?.sku);
            if (stockLimit <= 0) {
              return acc;
            }

            const nextQuantity = Math.min(quantity, stockLimit);
            acc.push({ ...item, quantity: nextQuantity });

            return acc;
          }, []);
          return { items: newItems };
        });
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.variant?.price ?? item.product.price;
          return total + price * item.quantity;
        }, 0);
      },

      getItem: (productId, variantSku) => {
        return get().items.find(
          (item) =>
            item.product._id === productId && (!variantSku || item.variant?.sku === variantSku)
        );
      },

      getItemStockLimit: (productId, variantSku) => {
        const item = get().getItem(productId, variantSku);
        if (!item) return 0;
        return getProductStockLimit(item.product, item.variant?.sku);
      },

      setDrawerOpen: (open) => set({ isDrawerOpen: open }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
    }),
    {
      name: 'magnateks-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
