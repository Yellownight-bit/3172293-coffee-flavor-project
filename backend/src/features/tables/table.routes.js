import { Router } from "express";
import { tableController } from "./table.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requirePermission } from "../../middlewares/permission.middleware.js";

const router = Router();

router.post(
  "/",
  authenticateToken,
  requirePermission("create_table"),
  tableController.create
);

router.get(
  "/",
  authenticateToken,
  requirePermission("list_table"),
  tableController.getAll
);

router.put(
  "/:id",
  authenticateToken,
  requirePermission("update_table"),
  tableController.update
);

router.patch(
  "/:id",
  authenticateToken,
  requirePermission("disable_table"),
  tableController.updateStatus
);

export default router;
