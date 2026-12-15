
import { Ingredient } from "../models/ingredient.model.js";
import { Order } from "../models/order.model.js";

import type {
  OrderStatus,
} from "../models/order.model.js";

import type {
  UpdateInventoryInput,
  UpdateOrderStatusInput,
  AdminOrdersQuery,
} from "../validators/admin.validator.js";

export class AdminError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AdminError";
  }
}

const MAX_STOCK = 1000000;

const ALLOWED_TRANSITIONS: Partial<
  Record<OrderStatus, OrderStatus>
> = {
  received: "in_kitchen",
  in_kitchen: "sent_to_delivery",
  sent_to_delivery: "delivered",
};

const ORDER_PROJECTION =
  "_id user items deliveryDetails subtotal deliveryFee total currency status paymentStatus paidAt createdAt updatedAt";

export async function getAdminInventory() {
  const ingredients = await Ingredient.find()
    .select(
      "_id name slug type price stock lowStockThreshold isAvailable"
    )
    .sort({ type: 1, name: 1 })
    .lean();

  return ingredients.map((ingredient) => ({
    ...ingredient,
    isLowStock:
      ingredient.stock <= ingredient.lowStockThreshold,
  }));
}

export async function updateAdminInventory(
  ingredientId: string,
  input: UpdateInventoryInput
) {
  const adjustment = input.stockAdjustment ?? 0;

  const updates: {
    lowStockThreshold?: number;
    isAvailable?: boolean;
  } = {};

  if (input.lowStockThreshold !== undefined) {
    updates.lowStockThreshold =
      input.lowStockThreshold;
  }

  if (input.isAvailable !== undefined) {
    updates.isAvailable = input.isAvailable;
  }

  const ingredient = await Ingredient.findOneAndUpdate(
    {
      _id: ingredientId,
      stock: {
        $gte: Math.max(0, -adjustment),
        $lte: MAX_STOCK - adjustment,
      },
    },
    {
      $inc: { stock: adjustment },
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select(
      "_id name slug type price stock lowStockThreshold isAvailable"
    )
    .lean();

  if (!ingredient) {
    const exists = await Ingredient.exists({
      _id: ingredientId,
    });

    if (!exists) {
      throw new AdminError(
        "Ingredient not found",
        404
      );
    }

    throw new AdminError(
      "Stock adjustment exceeds allowed limits",
      409
    );
  }

  return {
    ...ingredient,
    isLowStock:
      ingredient.stock <= ingredient.lowStockThreshold,
  };
}

export async function getAdminOrders(
  query: AdminOrdersQuery
) {
  const filter = query.status
    ? { status: query.status }
    : {};

  const skip = (query.page - 1) * query.limit;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .select(ORDER_PROJECTION)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function updateAdminOrderStatus(
  orderId: string,
  input: UpdateOrderStatusInput
) {
  const order = await Order.findById(orderId)
    .select("status paymentStatus")
    .lean();

  if (!order) {
    throw new AdminError(
      "Order not found",
      404
    );
  }

  if (order.paymentStatus !== "paid") {
    throw new AdminError(
      "Only paid orders can be processed",
      409
    );
  }

  if (ALLOWED_TRANSITIONS[order.status] !== input.status) {
    throw new AdminError(
      `Cannot change order status from ${order.status} to ${input.status}`,
      409
    );
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      status: order.status,
      paymentStatus: "paid",
    },
    {
      $set: {
        status: input.status,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select(ORDER_PROJECTION)
    .lean();

  if (!updatedOrder) {
    throw new AdminError(
      "Order status has changed. Please refresh and try again.",
      409
    );
  }

  return updatedOrder;
}

export async function getAdminOverview() {
  const [results, inventoryItems, lowStockItems, recentOrders] =
    await Promise.all([
      Order.aggregate<{
        totalOrders: number;
        paidRevenue: number;
        activeOrders: number;
        deliveredOrders: number;
      }>([
        {
          $group: {
            _id: null,

            totalOrders: { $sum: 1 },

            paidRevenue: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "paid"] },
                  "$total",
                  0,
                ],
              },
            },

            activeOrders: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$paymentStatus", "paid"] },
                      {
                        $in: [
                          "$status",
                          [
                            "received",
                            "in_kitchen",
                            "sent_to_delivery",
                          ],
                        ],
                      },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            deliveredOrders: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "delivered"] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),

      Ingredient.countDocuments(),

      Ingredient.countDocuments({
        $expr: {
          $lte: ["$stock", "$lowStockThreshold"],
        },
      }),

      Order.find()
        .select(ORDER_PROJECTION)
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

  const stats = results[0];

  return {
    totalOrders: stats?.totalOrders ?? 0,
    paidRevenue: stats?.paidRevenue ?? 0,
    activeOrders: stats?.activeOrders ?? 0,
    deliveredOrders: stats?.deliveredOrders ?? 0,
    inventoryItems,
    lowStockItems,
    recentOrders,
  };
}
