
import { Router } from "express";
import { orderController } from "./order.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requirePermission } from "../../middlewares/permission.middleware.js";

const router = Router();

router.post(
    "/",
    authenticateToken,
    requirePermission("create_order"),
    orderController.create
);

router.get(
    "/",
    authenticateToken,
    requirePermission("list_order"),
    orderController.getAll
);

router.get(
    "/options/products",
    authenticateToken,
    requirePermission("create_order"),
    orderController.getProductOptions
);

router.get(
    "/options/waiters",
    authenticateToken,
    requirePermission("create_order"),
    orderController.getWaiterOptions
);

router.get(
    "/options/tables",
    authenticateToken,
    requirePermission("create_order"),
    orderController.getTableOptions
);

router.get(
    "/kitchen",
    authenticateToken,
    requirePermission("prepare_order"),
    orderController.getKitchen
);

router.patch(
    "/:id/status",
    authenticateToken,
    requirePermission("list_order"),
    orderController.updateStatus
);

router.post(
    "/:id/payment",
    authenticateToken,
    requirePermission("charge_order"),
    orderController.pay
);

router.put(
    "/:id",
    authenticateToken,
    requirePermission("update_order"),
    orderController.update
);

export default router;
