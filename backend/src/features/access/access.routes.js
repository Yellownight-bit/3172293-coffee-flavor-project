// backend/src/features/access/access.routes.js

import { Router } from "express";
import { accessController } from "./access.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Verificar un permiso del usuario actual (lo usan todas las vistas)
router.get(
  "/check/:permissionCode",
  authenticateToken,
  accessController.testPermission,
);

// Consultar permisos directos y heredados de un usuario (solo administrador)
router.get(
  "/users/:userId/permissions",
  authenticateToken,
  requireRole("administrador"),
  accessController.getUserPermissionDetails,
);

// Actualizar permisos individuales de un usuario (solo administrador)
router.put(
  "/users/:userId/permissions",
  authenticateToken,
  requireRole("administrador"),
  accessController.updateUserPermissions,
);

export default router;