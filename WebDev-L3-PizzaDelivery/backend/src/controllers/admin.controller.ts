
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  AdminError,
  getAdminInventory,
  updateAdminInventory,
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminOverview
} from "../services/admin.service.js";

import {
  objectIdSchema,
  updateInventorySchema,
  updateOrderStatusSchema,
  adminOrdersQuerySchema,
} from "../validators/admin.validator.js";

function handleAdminError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof AdminError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  next(error);
}

export async function getInventoryController(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const inventory = await getAdminInventory();

    res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory,
    });
  } catch (error) {
    handleAdminError(error, res, next);
  }
}

export async function updateInventoryController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = objectIdSchema.safeParse(req.params.id);

    const result = updateInventorySchema.safeParse(
      req.body
    );

    if (!id.success || !result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid inventory update",
      });

      return;
    }

    const ingredient = await updateAdminInventory(
      id.data,
      result.data
    );

    res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      data: ingredient,
    });
  } catch (error) {
    handleAdminError(error, res, next);
  }
}

export async function getOrdersController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = adminOrdersQuerySchema.safeParse(
      req.query
    );

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid order filters",
      });

      return;
    }

    const data = await getAdminOrders(result.data);

    res.status(200).json({
      success: true,
      data: data.orders,
      pagination: data.pagination,
    });
  } catch (error) {
    handleAdminError(error, res, next);
  }
}

export async function updateOrderStatusController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = objectIdSchema.safeParse(req.params.id);

    const result = updateOrderStatusSchema.safeParse(
      req.body
    );

    if (!id.success || !result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid order status update",
      });

      return;
    }

    const order = await updateAdminOrderStatus(
      id.data,
      result.data
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    handleAdminError(error, res, next);
  }
}

export async function getOverviewController(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const overview = await getAdminOverview();

    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    handleAdminError(error, res, next);
  }
}

