import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { CartContext } from "./CartContext";
import { useAuth } from "../hooks/useAuth";

import type { CartItem } from "../types/cart.types";
import type { Pizza } from "../types/pizza.types";
import type {
  CustomPizzaSelection,
} from "../types/ingredient.types";

const MAX_QUANTITY = 10;

function readCart(storageKey: string): CartItem[] {
  try {
    const saved = localStorage.getItem(storageKey);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const storageKey =
    user?.role === "user"
      ? `pizzacraft_cart_${user.userId}`
      : null;

  return (
    <CartSession
      key={storageKey ?? "guest"}
      storageKey={storageKey}
    >
      {children}
    </CartSession>
  );
}

function CartSession({
  children,
  storageKey,
}: {
  children: ReactNode;
  storageKey: string | null;
}) {
  const [items, setItems] = useState<CartItem[]>(() =>
    storageKey ? readCart(storageKey) : []
  );

  useEffect(() => {
    if (!storageKey) return;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(items)
      );
    } catch {
      console.warn("Unable to save cart.");
    }
  }, [items, storageKey]);

  const addItem = (item: CartItem) => {
    if (!storageKey) return;

    setItems((previous) => {
      const existing = previous.find(
        (entry) => entry.id === item.id
      );

      if (existing) {
        return previous.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                quantity: Math.min(
                  entry.quantity + 1,
                  MAX_QUANTITY
                ),
              }
            : entry
        );
      }

      return [...previous, item];
    });
  };

  const addPizza = (pizza: Pizza) => {
    addItem({
      id: `menu-${pizza._id}`,
      type: "menu",
      pizzaId: pizza._id,
      name: pizza.name,
      image: pizza.image,
      unitPrice: pizza.price,
      quantity: 1,
    });
  };

  const addCustomPizza = (
    selection: CustomPizzaSelection
  ) => {
    const { base, sauce, cheese, vegetables } =
      selection;

    if (!base || !sauce || !cheese) return;

    const vegetableIds = vegetables
      .map((item) => item._id)
      .sort();

    const id = [
      "custom",
      base._id,
      sauce._id,
      cheese._id,
      ...vegetableIds,
    ].join("-");

    const unitPrice =
      base.price +
      sauce.price +
      cheese.price +
      vegetables.reduce(
        (sum, item) => sum + item.price,
        0
      );

    addItem({
      id,
      type: "custom",
      name: "Your Custom Pizza",
      image: "/images/pizzas/margherita.jpg",
      unitPrice,
      quantity: 1,
      selection: {
        base,
        sauce,
        cheese,
        vegetables: [...vegetables],
      },
    });
  };

  const removeItem = (id: string) => {
    setItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const updateQuantity = (
    id: string,
    quantity: number
  ) => {
    if (!Number.isSafeInteger(quantity)) return;

    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.min(
                quantity,
                MAX_QUANTITY
              ),
            }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);

    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        console.warn("Unable to clear saved cart.");
      }
    }
  };

  const itemCount = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = items.reduce(
    (sum, item) =>
      sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addPizza,
        addCustomPizza,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}