import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  variantId: number;
  productId: number;
  title: string;
  variantTitle: string;
  sku: string;
  price: number;
  image: string | null;
  quantity: number;
}

interface AddToCartInput {
  variantId: number;
  productId: number;
  title: string;
  variantTitle: string;
  sku: string;
  price: number;
  image?: string | null;
}

interface CartState {
  items: CartItem[];
  hasHydrated: boolean;

  addToCart: (item: AddToCartInput) => void;
  removeFromCart: (variantId: number) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  clearCart: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist<CartState, [], [], { items: CartItem[] }>(
    (set) => ({
      items: [],
      hasHydrated: false,

      addToCart: (item) =>
        set((state) => {
          const existingItem = state.items.find(
            (cartItem) => cartItem.variantId === item.variantId,
          );

          if (existingItem) {
            return {
              items: state.items.map((cartItem) =>
                cartItem.variantId === item.variantId
                  ? {
                      ...cartItem,
                      quantity: cartItem.quantity + 1,
                    }
                  : cartItem,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...item,
                image: item.image ?? null,
                quantity: 1,
              },
            ],
          };
        }),

      removeFromCart: (variantId) =>
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.variantId !== variantId)
              : state.items.map((item) =>
                  item.variantId === variantId ? { ...item, quantity } : item,
                ),
        })),

      clearCart: () => set({ items: [] }),

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "commerce-os-cart",
      version: 2,

      partialize: (state) => ({
        items: state.items,
      }),

      migrate: () => ({
        items: [],
      }),

      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
