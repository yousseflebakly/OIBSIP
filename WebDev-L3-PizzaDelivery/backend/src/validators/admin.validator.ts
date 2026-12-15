
import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

export const updateInventorySchema = z
  .object({
    stockAdjustment: z
      .number()
      .int()
      .min(-1000000)
      .max(1000000)
      .optional(),

    lowStockThreshold: z
      .number()
      .int()
      .min(0)
      .max(1000000)
      .optional(),

    isAvailable: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export const updateOrderStatusSchema = z
  .object({
    status: z.enum([
      "in_kitchen",
      "sent_to_delivery",
      "delivered",
    ]),
  })
  .strict();

export const adminOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  status: z
    .enum([
      "pending",
      "received",
      "in_kitchen",
      "sent_to_delivery",
      "delivered",
      "cancelled",
    ])
    .optional(),
});

export type UpdateInventoryInput = z.infer<
  typeof updateInventorySchema
>;

export type UpdateOrderStatusInput = z.infer<
  typeof updateOrderStatusSchema
>;

export type AdminOrdersQuery = z.infer<
  typeof adminOrdersQuerySchema
>;
