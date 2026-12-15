export interface RecipeIngredient {
  slug: string;
  quantity: number;
}

export const pizzaRecipes: Record<
  string,
  RecipeIngredient[]
> = {
  margherita: [
    { slug: "classic-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
  ],

  pepperoni: [
    { slug: "classic-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
  ],

  "bbq-chicken": [
    { slug: "classic-crust", quantity: 1 },
    { slug: "bbq", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
    { slug: "red-onion", quantity: 1 },
  ],

  "four-cheese": [
    { slug: "classic-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "four-cheese", quantity: 1 },
  ],

  "veggie-supreme": [
    { slug: "classic-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
    { slug: "mushrooms", quantity: 1 },
    { slug: "olives", quantity: 1 },
    { slug: "bell-peppers", quantity: 1 },
    { slug: "red-onion", quantity: 1 },
  ],

  "meat-lovers": [
    { slug: "thick-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
  ],

  "mushroom-classic": [
    { slug: "classic-crust", quantity: 1 },
    { slug: "classic-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
    { slug: "mushrooms", quantity: 1 },
  ],

  "spicy-chicken": [
    { slug: "classic-crust", quantity: 1 },
    { slug: "spicy-tomato", quantity: 1 },
    { slug: "mozzarella", quantity: 1 },
    { slug: "jalapenos", quantity: 1 },
  ],
};