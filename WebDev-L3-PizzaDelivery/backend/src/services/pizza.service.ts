import { Pizza } from "../models/pizza.model.js";

export const getAvailablePizzas = async () => {
  return Pizza.find({
    isAvailable: true,
  })
    .select("-__v")
    .sort({ isFeatured: -1, name: 1 })
    .lean();
};

export const getPizzaBySlug = async (slug: string) => {
  return Pizza.findOne({
    slug,
    isAvailable: true,
  })
    .select("-__v")
    .lean();
};