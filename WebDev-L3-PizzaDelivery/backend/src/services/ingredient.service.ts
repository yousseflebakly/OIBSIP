import { Ingredient } from "../models/ingredient.model.js";

export const getAvailableIngredients = async () => {
  return Ingredient.find({
    isAvailable: true,
    stock: { $gt: 0 },
  })
    .select("_id name slug type price")
    .sort({ price: 1, name: 1 })
    .lean();
};