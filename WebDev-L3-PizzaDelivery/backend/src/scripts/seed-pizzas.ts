import "dotenv/config";
import mongoose from "mongoose";
import { Pizza } from "../models/pizza.model.js";

const pizzas = [
  {
    name: "Margherita",
    slug: "margherita",
    description: "Fresh mozzarella, tomato sauce and basil.",
    price: 29900,
    image: "/images/pizzas/margherita.jpg",
    category: "vegetarian",
    ingredients: ["Mozzarella", "Tomato", "Basil"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Pepperoni",
    slug: "pepperoni",
    description: "Classic beef pepperoni with melted mozzarella.",
    price: 39900,
    image: "/images/pizzas/pepperoni.jpg",
    category: "classic",
    ingredients: ["Beef Pepperoni", "Mozzarella", "Tomato"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "BBQ Chicken",
    slug: "bbq-chicken",
    description: "Grilled chicken, BBQ sauce and red onions.",
    price: 44900,
    image: "/images/pizzas/bbq-chicken.jpg",
    category: "specialty",
    ingredients: ["Chicken", "BBQ Sauce", "Red Onion"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Four Cheese",
    slug: "four-cheese",
    description: "A rich combination of four delicious cheeses.",
    price: 42900,
    image: "/images/pizzas/four-cheese.jpg",
    category: "vegetarian",
    ingredients: ["Mozzarella", "Cheddar", "Parmesan", "Gouda"],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: "Veggie Supreme",
    slug: "veggie-supreme",
    description: "Fresh vegetables with mozzarella and tomato sauce.",
    price: 34900,
    image: "/images/pizzas/veggie-supreme.jpg",
    category: "vegetarian",
    ingredients: ["Bell Pepper", "Olives", "Mushrooms", "Onion"],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: "Meat Lovers",
    slug: "meat-lovers",
    description: "Loaded with beef, chicken and beef pepperoni.",
    price: 49900,
    image: "/images/pizzas/meat-lovers.jpg",
    category: "specialty",
    ingredients: ["Beef", "Chicken", "Beef Pepperoni"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Mushroom Classic",
    slug: "mushroom-classic",
    description: "Fresh mushrooms and melted mozzarella.",
    price: 32900,
    image: "/images/pizzas/mushroom-classic.jpg",
    category: "vegetarian",
    ingredients: ["Mushrooms", "Mozzarella", "Tomato"],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: "Spicy Chicken",
    slug: "spicy-chicken",
    description: "Spicy grilled chicken with jalapenos.",
    price: 41900,
    image: "/images/pizzas/spicy-chicken.jpg",
    category: "classic",
    ingredients: ["Chicken", "Jalapenos", "Mozzarella"],
    isAvailable: true,
    isFeatured: false,
  },
];

async function seedPizzas() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(uri);

    for (const pizza of pizzas) {
      await Pizza.updateOne(
        { slug: pizza.slug },
        { $setOnInsert: pizza },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Pizza catalog seeded successfully");
    console.log(`Processed ${pizzas.length} pizzas`);
  } catch (error) {
    console.error("Pizza seeding failed", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedPizzas();