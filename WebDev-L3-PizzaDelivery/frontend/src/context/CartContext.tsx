import { createContext } from "react";
import type { CartItem } from "../types/cart.types";
import type { Pizza } from "../types/pizza.types";
import type {
  CustomPizzaSelection,
} from "../types/ingredient.types";

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;

  addPizza: (pizza: Pizza) => void;
  addCustomPizza: (
    selection: CustomPizzaSelection
  ) => void;

  removeItem: (id: string) => void;
  updateQuantity: (
    id: string,
    quantity: number
  ) => void;

  clearCart: () => void;
}

export const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );