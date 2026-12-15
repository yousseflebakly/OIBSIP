import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const quantitySchema = z
  .number()
  .int()
  .min(1)
  .max(10);

const menuItemSchema = z.strictObject({
  type: z.literal("menu"),
  pizzaId: objectIdSchema,
  quantity: quantitySchema,
});

const customItemSchema = z.strictObject({
  type: z.literal("custom"),
  baseId: objectIdSchema,
  sauceId: objectIdSchema,
  cheeseId: objectIdSchema,

  vegetableIds: z
    .array(objectIdSchema)
    .max(20)
    .refine(
      (ids) =>
        new Set(ids.map((id) => id.toLowerCase())).size ===
        ids.length,
      "Duplicate toppings are not allowed"
    ),

  quantity: quantitySchema,
});

const deliverySchema = z.strictObject({
  fullName: z.string().trim().min(3).max(100),

  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,15}$/),

  address: z.string().trim().min(10).max(250),

  city: z.string().trim().min(2).max(100),

  postalCode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/),

  notes: z.string().trim().max(500).optional(),
});

export const createOrderSchema = z.strictObject({
  items: z
    .array(
      z.discriminatedUnion("type", [
        menuItemSchema,
        customItemSchema,
      ])
    )
    .min(1)
    .max(50),

  deliveryDetails: deliverySchema,
});

export type CreateOrderInput = z.infer<
  typeof createOrderSchema
>;