
import type {
  Order,
  OrderStatus,
} from "./order.types";

export type IngredientType =
  | "base"
  | "sauce"
  | "cheese"
  | "vegetable";

export interface AdminIngredient {
  _id: string;
  name: string;
  slug: string;
  type: IngredientType;
  price: number;
  stock: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  isLowStock: boolean;
}

export interface InventoryUpdate {
  stockAdjustment?: number;
  lowStockThreshold?: number;
  isAvailable?: boolean;
}

export type AdminOrder = Order;

export type AdminOrderNextStatus =
  | "in_kitchen"
  | "sent_to_delivery"
  | "delivered";

export interface AdminOrdersQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminOrdersResponse {
  success: boolean;
  data: AdminOrder[];
  pagination: Pagination;
}

export interface AdminInventoryResponse {
  success: boolean;
  count: number;
  data: AdminIngredient[];
}

export interface AdminUpdateResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type AdminTab =
  | "overview"
  | "inventory"
  | "orders";


export interface AdminOverviewData {
  totalOrders: number;
  paidRevenue: number;
  activeOrders: number;
  deliveredOrders: number;
  inventoryItems: number;
  lowStockItems: number;
  recentOrders: AdminOrder[];
}

export interface AdminOverviewResponse {
  success: boolean;
  data: AdminOverviewData;
}

