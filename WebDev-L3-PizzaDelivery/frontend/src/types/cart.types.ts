import type { CustomPizzaSelection } from "./ingredient.types";

interface BaseCartItem {
  id: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

export interface MenuCartItem extends BaseCartItem {
  type: "menu";
  pizzaId: string;
}

export interface CustomCartItem extends BaseCartItem {
  type: "custom";
  selection: CustomPizzaSelection;
}

export type CartItem = MenuCartItem | CustomCartItem;