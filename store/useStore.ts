import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
  cartQuantity?: number;
}

interface PosState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;

  cart: Product[];
  addToCart: (product: Product) => void;
  clearCart: () => void;
  cartTotal: () => number;
}

export const useStore = create<PosState>()(
  persist(
    (set, get) => ({
      // State Autentikasi
      token: null,
      setToken: (token) => set({ token }),
      logout: () => set({ token: null, cart: [] }),

      // State Keranjang
      cart: [],
      addToCart: (product) => {
        const cart = get().cart;
        const existing = cart.find((item) => item.id === product.id);

        if (existing) {
          if (existing.cartQuantity! >= product.stock) return; // Cegah melebihi stok asli
          set({
            cart: cart.map((item) =>
              item.id === product.id
                ? { ...item, cartQuantity: item.cartQuantity! + 1 }
                : item
            ),
          });
        } else {
          set({ cart: [...cart, { ...product, cartQuantity: 1 }] });
        }
      },
      clearCart: () => set({ cart: [] }),
      cartTotal: () => get().cart.reduce((total, item) => total + item.price * (item.cartQuantity || 1), 0),
    }),
    {
      name: 'pos-storage', // Kunci penyimpanan di browser
    }
  )
);