import { Pizza } from "../models/pizza.model.js";
import { Ingredient } from "../models/ingredient.model.js";
import { Order } from "../models/order.model.js";

import type {
  OrderItem,
  OrderIngredient,
} from "../models/order.model.js";

import type {
  CreateOrderInput,
} from "../validators/order.validator.js";

const DELIVERY_FEE = 4900;

interface OrderCreationOptions {
  idempotencyKey: string;
  requestHash: string;
}

export class OrderError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "OrderError";
  }
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput,
  options?: OrderCreationOptions
) {
  const orderItems: OrderItem[] = [];
  const requiredStock = new Map<string, number>();

  for (const item of input.items) {
    if (item.type === "menu") {
      const pizza = await Pizza.findOne({
        _id: item.pizzaId,
        isAvailable: true,
      });

      if (!pizza) {
        throw new OrderError(
          "One of the selected pizzas is unavailable",
          409
        );
      }

      orderItems.push({
        type: "menu",
        pizzaId: pizza._id,
        name: pizza.name,
        image: pizza.image,
        unitPrice: pizza.price,
        quantity: item.quantity,
        totalPrice: pizza.price * item.quantity,
        ingredients: [],
      });

      continue;
    }

    const selections = [
      { id: item.baseId, type: "base" },
      { id: item.sauceId, type: "sauce" },
      { id: item.cheeseId, type: "cheese" },

      ...item.vegetableIds.map((id) => ({
        id,
        type: "vegetable",
      })),
    ];

    const ingredients = await Ingredient.find({
      _id: {
        $in: selections.map(
          (selection) => selection.id
        ),
      },
      isAvailable: true,
    });

    const ingredientMap = new Map(
      ingredients.map((ingredient) => [
        ingredient._id.toString(),
        ingredient,
      ])
    );

    const orderIngredients: OrderIngredient[] = [];

    for (const selection of selections) {
      const id = selection.id.toLowerCase();

      const ingredient = ingredientMap.get(id);

      if (
        !ingredient ||
        ingredient.type !== selection.type
      ) {
        throw new OrderError(
          "Invalid or unavailable pizza ingredient",
          409
        );
      }

      const totalRequired =
        (requiredStock.get(id) ?? 0) + item.quantity;

      if (ingredient.stock < totalRequired) {
        throw new OrderError(
          `${ingredient.name} has insufficient stock`,
          409
        );
      }

      requiredStock.set(id, totalRequired);

      orderIngredients.push({
        ingredientId: ingredient._id,
        name: ingredient.name,
        type: ingredient.type,
        price: ingredient.price,
      });
    }

    const unitPrice = orderIngredients.reduce(
      (sum, ingredient) => sum + ingredient.price,
      0
    );

    orderItems.push({
      type: "custom",
      name: "Your Custom Pizza",
      image: "/images/pizzas/margherita.jpg",
      unitPrice,
      quantity: item.quantity,
      totalPrice: unitPrice * item.quantity,
      ingredients: orderIngredients,
    });
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.totalPrice,
    0
  );

  const total = subtotal + DELIVERY_FEE;

  if (!Number.isSafeInteger(total) || total <= 0) {
    throw new OrderError(
      "Invalid order total",
      400
    );
  }

  const order = await Order.create({
    user: userId,
    items: orderItems,
    deliveryDetails: input.deliveryDetails,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total,
    currency: "INR",
    status: "pending",
    paymentStatus: "pending",

    ...(options
      ? {
          idempotencyKey: options.idempotencyKey,
          requestHash: options.requestHash,
        }
      : {}),
  });

  return order;
}

export async function getUserOrders(
  userId: string
) {
  return Order.find({ user: userId })
    .select("-__v -idempotencyKey -requestHash")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export async function getUserOrder(
  userId: string,
  orderId: string
) {
  if (!/^[a-fA-F0-9]{24}$/.test(orderId)) {
    throw new OrderError(
      "Invalid order ID",
      400
    );
  }

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  })
    .select("-__v -idempotencyKey -requestHash")
    .lean();

  if (!order) {
    throw new OrderError(
      "Order not found",
      404
    );
  }

  return order;
}