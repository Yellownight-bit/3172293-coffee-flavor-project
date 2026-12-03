import { Router } from "express";
import { tableController } from "./table.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  authenticateToken,
  requireRole("administrador"),
  tableController.create
);

router.get(
  "/",
  authenticateToken,
  requireRole("administrador"),
  tableController.getAll
);

router.put(
  "/:id",
  authenticateToken,
  requireRole("administrador"),
  tableController.update
);

router.patch(
  "/:id",
  authenticateToken,
  requireRole("administrador"),
  tableController.updateStatus
);

export default router;
