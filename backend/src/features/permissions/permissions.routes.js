// backend/src/features/permissions/permissions.routes.js
// Lista de permisos del sistema: solo el administrador (página Accesos)

import { Router } from "express";
import { permissionController } from "./permissions.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";

const router = Router();

router.get(
  "/",
  authenticateToken,
  requireRole("administrador"),
  permissionController.getAll,
);

export default router;