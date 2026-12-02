// backend/src/features/groups/groups.routes.js
// Grupos y sus permisos: solo el administrador (página Accesos)

import { Router } from "express";
import { groupsController } from "./groups.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Todas las rutas de grupos exigen sesión y rol administrador
router.use(authenticateToken, requireRole("administrador"));

router.get("/", groupsController.getAll);
router.get("/:groupId/permissions", groupsController.getPermissionsByGroupId);
router.put("/:groupId/permissions", groupsController.updatePermissions);

export default router;