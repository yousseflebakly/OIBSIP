import { Schema, model, type Document } from "mongoose";

export interface IPizza extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: "classic" | "vegetarian" | "specialty";
  ingredients: string[];
  isAvailable: boolean;
  isFeatured: boolean;
}

const pizzaSchema = new Schema<IPizza>(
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
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["classic", "vegetarian", "specialty"],
      required: true,
    },
    ingredients: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Pizza = model<IPizza>("Pizza", pizzaSchema);