import mongoose, { Schema, Document } from "mongoose";

export type ReservationStatus =
  | "reserved"
  | "consumed"
  | "released";

export interface ReservedIngredient {
  ingredientId: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IInventoryReservation extends Document {
  orderId: mongoose.Types.ObjectId;
  ingredients: ReservedIngredient[];
  status: ReservationStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reservedIngredientSchema =
  new Schema<ReservedIngredient>(
    {
      ingredientId: {
        type: Schema.Types.ObjectId,
        ref: "Ingredient",
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger,
      },
    },
    { _id: false }
  );

const reservationSchema =
  new Schema<IInventoryReservation>(
    {
      orderId: {
        type: Schema.Types.ObjectId,
        ref: "Order",
        required: true,
        unique: true,
      },
      ingredients: {
        type: [reservedIngredientSchema],
        required: true,
      },
      status: {
        type: String,
        enum: ["reserved", "consumed", "released"],
        default: "reserved",
      },
      expiresAt: {
        type: Date,
        required: true,
      },
    },
    { timestamps: true }
  );

reservationSchema.index({
  status: 1,
  expiresAt: 1,
});

export const InventoryReservation =
  mongoose.model<IInventoryReservation>(
    "InventoryReservation",
    reservationSchema
  );