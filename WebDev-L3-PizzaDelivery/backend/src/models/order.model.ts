import mongoose, { Schema, Document } from "mongoose";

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

export interface OrderIngredient {
  ingredientId: mongoose.Types.ObjectId;
  name: string;
  type: "base" | "sauce" | "cheese" | "vegetable";
  price: number;
}

export interface OrderItem {
  type: "menu" | "custom";
  pizzaId?: mongoose.Types.ObjectId;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  ingredients: OrderIngredient[];
}

export interface DeliveryDetails {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes?: string;
}

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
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
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  idempotencyKey?: string;
  requestHash?: string;
  paymentMode?: "mock" | "razorpay";
}

const ingredientSchema = new Schema<OrderIngredient>(
  {
    ingredientId: {
      type: Schema.Types.ObjectId,
      ref: "Ingredient",
      required: true,
    },
    name: {
      type: String,
      required: true,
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
  },
  { _id: false }
);

const orderItemSchema = new Schema<OrderItem>(
  {
    type: {
      type: String,
      enum: ["menu", "custom"],
      required: true,
    },
    pizzaId: {
      type: Schema.Types.ObjectId,
      ref: "Pizza",
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      validate: Number.isSafeInteger,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    ingredients: {
      type: [ingredientSchema],
      default: [],
    },
  },
  { _id: false }
);

const deliverySchema = new Schema<DeliveryDetails>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    paymentMode: {
  type: String,
  enum: ["mock", "razorpay"],
},
    idempotencyKey: {
  type: String,
  immutable: true,
},
requestHash: {
  type: String,
  immutable: true,
  select: false,
},
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items: OrderItem[]) =>
          items.length > 0 && items.length <= 50,
        message: "Invalid number of order items",
      },
    },
    deliveryDetails: {
      type: deliverySchema,
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
    },
    status: {
      type: String,
      enum: [
        "pending",
        "received",
        "in_kitchen",
        "sent_to_delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    razorpayOrderId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    paidAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index(
  { user: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  }
);
export const Order = mongoose.model<IOrder>(
  "Order",
  orderSchema
);