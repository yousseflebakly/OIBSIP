import "dotenv/config";
import mongoose from "mongoose";

import {
  Ingredient,
  type IngredientType,
} from "../models/ingredient.model.js";

const ingredients: {
  name: string;
  slug: string;
  type: IngredientType;
  price: number;
}[] = [
  // Pizza bases
  {
    name: "Thin Crust",
    slug: "thin-crust",
    type: "base",
    price: 14900,
  },
  {
    name: "Classic Crust",
    slug: "classic-crust",
    type: "base",
    price: 16900,
  },
  {
    name: "Thick Crust",
    slug: "thick-crust",
    type: "base",
    price: 18900,
  },
  {
    name: "Cheese Stuffed",
    slug: "cheese-stuffed",
    type: "base",
    price: 22900,
  },
  {
    name: "Whole Wheat",
    slug: "whole-wheat",
    type: "base",
    price: 17900,
  },

  // Pizza sauces
  {
    name: "Classic Tomato",
    slug: "classic-tomato",
    type: "sauce",
    price: 2000,
  },
  {
    name: "BBQ",
    slug: "bbq",
    type: "sauce",
    price: 3000,
  },
  {
    name: "Pesto",
    slug: "pesto",
    type: "sauce",
    price: 4000,
  },
  {
    name: "Garlic White",
    slug: "garlic-white",
    type: "sauce",
    price: 3000,
  },
  {
    name: "Spicy Tomato",
    slug: "spicy-tomato",
    type: "sauce",
    price: 2500,
  },

  // Cheese
  {
    name: "Mozzarella",
    slug: "mozzarella",
    type: "cheese",
    price: 5000,
  },
  {
    name: "Cheddar",
    slug: "cheddar",
    type: "cheese",
    price: 6000,
  },
  {
    name: "Parmesan",
    slug: "parmesan",
    type: "cheese",
    price: 7000,
  },
  {
    name: "Four Cheese",
    slug: "four-cheese",
    type: "cheese",
    price: 9000,
  },

  // Vegetables
  {
    name: "Mushrooms",
    slug: "mushrooms",
    type: "vegetable",
    price: 2500,
  },
  {
    name: "Olives",
    slug: "olives",
    type: "vegetable",
    price: 2500,
  },
  {
    name: "Bell Peppers",
    slug: "bell-peppers",
    type: "vegetable",
    price: 2000,
  },
  {
    name: "Red Onion",
    slug: "red-onion",
    type: "vegetable",
    price: 1500,
  },
  {
    name: "Jalapenos",
    slug: "jalapenos",
    type: "vegetable",
    price: 2000,
  },
  {
    name: "Sweet Corn",
    slug: "sweet-corn",
    type: "vegetable",
    price: 2000,
  },
];

async function seedIngredients() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri);

    for (const ingredient of ingredients) {
      await Ingredient.updateOne(
        { slug: ingredient.slug },
        {
          $setOnInsert: {
            ...ingredient,
            stock: 100,
            lowStockThreshold: 20,
            isAvailable: true,
          },
        },
        {
          upsert: true,
          runValidators: true,
        }
      );
    }

    console.log("Ingredients seeded successfully");
    console.log(`Processed ${ingredients.length} ingredients`);
  } catch (error) {
    console.error("Ingredient seeding failed", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedIngredients();