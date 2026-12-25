import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  EMPTY_CART,
  type AddToCartInput,
  type CartLine,
  type CartState,
} from "./CartTypes";
import { CartContext } from "./CartContext";

const STORAGE_KEY = "fd_cart_v2";

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    typeof line.name === "string" &&
    typeof line.price === "number" &&
    typeof line.quantity === "number"
  );
}

function loadCart(): CartState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return EMPTY_CART;
    const parsed = JSON.parse(saved) as unknown;
    if (typeof parsed !== "object" || parsed === null) return EMPTY_CART;
    const cart = parsed as Record<string, unknown>;
    if (
      typeof cart.restaurantId !== "string" ||
      typeof cart.restaurantName !== "string" ||
      !Array.isArray(cart.lines) ||
      !cart.lines.every(isCartLine)
    ) {
      return EMPTY_CART;
    }
    return {
      restaurantId: cart.restaurantId,
      restaurantName: cart.restaurantName,
      lines: cart.lines,
    };
  } catch {
    return EMPTY_CART;
  }
}

interface CartProviderProps {
  children: ReactNode;
}

interface PendingSwitch {
  input: AddToCartInput;
  line: CartLine;
}

export default function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<CartState>(loadCart);
  const [pendingSwitch, setPendingSwitch] = useState<PendingSwitch | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const clearCart = () => setCart(EMPTY_CART);

  const addToCart = (input: AddToCartInput) => {
    const line: CartLine = {
      productId: input.product.productId,
      name: input.product.name,
      price: input.product.price,
      image: input.product.image,
      quantity: input.quantity,
    };

    if (cart.restaurantId && cart.restaurantId !== input.restaurantId) {
      setPendingSwitch({ input, line });
      return;
    }

    setCart((prev) => {
      const lines = prev.lines.some((item) => item.productId === line.productId)
        ? prev.lines.map((item) =>
            item.productId === line.productId
              ? { ...item, quantity: item.quantity + line.quantity }
              : item,
          )
        : [...prev.lines, line];
      return {
        restaurantId: input.restaurantId,
        restaurantName: input.restaurantName,
        lines,
      };
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const lines = prev.lines.filter((item) => item.productId !== productId);
      if (lines.length === 0) return EMPTY_CART;
      return { ...prev, lines };
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    setCart((prev) => ({
      ...prev,
      lines: prev.lines.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    }));
  };

  const confirmSwitch = () => {
    if (!pendingSwitch) return;
    const { input, line } = pendingSwitch;
    setPendingSwitch(null);
    setCart({
      restaurantId: input.restaurantId,
      restaurantName: input.restaurantName,
      lines: [line],
    });
  };

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart }}
    >
      {children}
      <ConfirmDialog
        open={pendingSwitch !== null}
        title="Start a new cart?"
        message={`Your cart has items from ${cart.restaurantName || "another restaurant"}. Start a new cart for ${pendingSwitch?.input.restaurantName ?? "this restaurant"}?`}
        confirmLabel="Start new cart"
        onConfirm={confirmSwitch}
        onClose={() => setPendingSwitch(null)}
      />
    </CartContext.Provider>
  );
}
