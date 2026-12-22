import { createContext } from "react";
import type { AddToCartInput, CartState } from "./CartTypes";

export interface CartContextType {
  cart: CartState;
  addToCart: (input: AddToCartInput) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export const CartContext =
  createContext<CartContextType | undefined>(undefined);
