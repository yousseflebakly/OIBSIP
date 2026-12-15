import type { DeliveryDetails } from "./checkout.types";

export type OrderStatus =
  | "pending"
  | "received"
  | "in_kitchen"
  | "sent_to_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface MenuOrderInput {
  type: "menu";
  pizzaId: string;
  quantity: number;
}

export interface CustomOrderInput {
  type: "custom";
  baseId: string;
  sauceId: string;
  cheeseId: string;
  vegetableIds: string[];
  quantity: number;
}

export type OrderItemInput =
  | MenuOrderInput
  | CustomOrderInput;

export interface CreateOrderInput {
  items: OrderItemInput[];
  deliveryDetails: DeliveryDetails;
}

export interface OrderIngredient {
  ingredientId: string;
  name: string;
  type: "base" | "sauce" | "cheese" | "vegetable";
  price: number;
}

export interface OrderItem {
  type: "menu" | "custom";
  pizzaId?: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  ingredients: OrderIngredient[];
}

export interface Order {
  _id: string;
  user: string;
  items: OrderItem[];
  deliveryDetails: DeliveryDetails;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: "INR";
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  success: boolean;
  message?: string;
  data: Order;
}

export interface OrdersResponse {
  success: boolean;
  count: number;
  data: Order[];
}