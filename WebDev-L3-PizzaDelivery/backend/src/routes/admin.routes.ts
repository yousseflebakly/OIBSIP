
import { Router } from "express";

import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";

import {
  getOverviewController,
  getInventoryController,
  updateInventoryController,
  getOrdersController,
  updateOrderStatusController,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/overview", getOverviewController);

router.get("/inventory", getInventoryController);

router.patch(
  "/inventory/:id",
  updateInventoryController
);

router.get("/orders", getOrdersController);

router.patch(
  "/orders/:id/status",
  updateOrderStatusController
);

export default router;
