"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ordersService } from "@/services/ordersService";
import { CartItem } from "@/types/orders";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clear: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }
    setIsLoading(true);
    try {
      const cart = await ordersService.getCart();
      setItems(cart.cart);
      setSubtotal(cart.subtotal);
    } catch {
      // Silently fail — cart will be empty
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      await ordersService.addToCart(productId, quantity);
      await refresh();
    },
    [refresh]
  );

  const updateItem = useCallback(
    async (itemId: number, quantity: number) => {
      await ordersService.updateCartItem(itemId, quantity);
      await refresh();
    },
    [refresh]
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      await ordersService.removeCartItem(itemId);
      await refresh();
    },
    [refresh]
  );

  const clear = useCallback(() => {
    setItems([]);
    setSubtotal(0);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
        subtotal,
        isLoading,
        refresh,
        addItem,
        updateItem,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
