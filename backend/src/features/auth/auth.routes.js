
import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

const router = Router();

// Iniciar sesión
router.post("/login", authController.login);

// Solicitar recuperación de contraseña
router.post("/recover-password", authController.recoverPassword);

// Verificar código de recuperación
router.post("/verify-code", authController.verifyResetCode);

// Restablecer contraseña
router.post("/reset-password", authController.resetPassword);

// Cerrar sesión
router.post("/logout", authenticateToken, authController.logout);

export default router;
