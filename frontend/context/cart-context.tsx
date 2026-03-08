"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Product } from "@/types";
import { useAuth } from "@/context/auth-context";
import { api } from "@/services/api";

interface CartState {
  items: CartItem[];
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | undefined>(undefined);
const KEY = "cartItems";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored) {
      setItems(JSON.parse(stored));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!user) return;

    const syncFromDb = async () => {
      try {
        const response = await api.get<{ success: boolean; data: { product: Product; quantity: number }[] }>("/cart");
        const dbItems =
          response?.data?.map((item) => ({
            product: item.product,
            quantity: item.quantity
          })) || [];

        setItems((prev) => {
          const merged = new Map<string, CartItem>();
          [...prev, ...dbItems].forEach((item) => {
            const existing = merged.get(item.product._id);
            if (existing) {
              merged.set(item.product._id, { ...existing, quantity: existing.quantity + item.quantity });
            } else {
              merged.set(item.product._id, item);
            }
          });
          return Array.from(merged.values());
        });
      } catch {
        // fallback to local cart
      }
    };

    syncFromDb();
  }, [user]);

  useEffect(() => {
    if (!user || !hydrated) return;
    api
      .put("/cart/sync", {
        items: items.map((item) => ({ product: item.product._id, quantity: item.quantity }))
      })
      .catch(() => null);
  }, [items, user, hydrated]);

  const addItem = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const updateQty = (productId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) => prev.map((item) => (item.product._id === productId ? { ...item, quantity } : item)));
  };

  const clear = () => setItems([]);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const price = item.product.discountPrice ?? item.product.price;
        return sum + price * item.quantity;
      }, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      subtotal,
      addItem,
      removeItem,
      updateQty,
      clear
    }),
    [items, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
