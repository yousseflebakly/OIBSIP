export type PizzaCategory =
  | "classic"
  | "vegetarian"
  | "specialty";

export interface Pizza {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: PizzaCategory;
  ingredients: string[];
  isAvailable: boolean;
  isFeatured: boolean;
}

export interface PizzasResponse {
  success: boolean;
  count: number;
  data: Pizza[];
}

export interface PizzaResponse {
  success: boolean;
  data: Pizza;
}