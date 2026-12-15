export type IngredientType =
  | "base"
  | "sauce"
  | "cheese"
  | "vegetable";

export interface Ingredient {
  _id: string;
  name: string;
  slug: string;
  type: IngredientType;
  price: number;
}

export interface IngredientsResponse {
  success: boolean;
  count: number;
  data: Ingredient[];
}

export interface CustomPizzaSelection {
  base: Ingredient | null;
  sauce: Ingredient | null;
  cheese: Ingredient | null;
  vegetables: Ingredient[];
}