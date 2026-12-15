import { Schema, model, type Document } from "mongoose";

export type IngredientType =
  | "base"
  | "sauce"
  | "cheese"
  | "vegetable";

export interface IIngredient extends Document {
  name: string;
  slug: string;
  type: IngredientType;
  price: number;
  stock: number;
  lowStockThreshold: number;
  isAvailable: boolean;
}

const ingredientSchema = new Schema<IIngredient>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["base", "sauce", "cheese", "vegetable"],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 100,
      validate: Number.isSafeInteger,
    },
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 20,
      validate: Number.isSafeInteger,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Ingredient = model<IIngredient>(
  "Ingredient",
  ingredientSchema
);