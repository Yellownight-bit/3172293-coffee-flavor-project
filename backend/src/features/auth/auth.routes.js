
import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { rateLimit, emailOf } from "../../middlewares/rateLimit.middleware.js";

const router = Router();

// Límites de solicitudes de recuperación
const recoverByIp = rateLimit({
    max: 10,
    windowMinutes: 15,
    keyOf: (req) => req.ip,
});

const recoverByEmail = rateLimit({
    max: 3,
    windowMinutes: 15,
    keyOf: (req) => `${req.ip}|${emailOf(req)}`,
});

// Iniciar sesión
router.post("/login", authController.login);

// Solicitar recuperación de contraseña
router.post(
    "/recover-password",
    recoverByIp,
    recoverByEmail,
    authController.recoverPassword,
);

// Verificar código de recuperación
router.post("/verify-code", authController.verifyResetCode);

// Restablecer contraseña
router.post("/reset-password", authController.resetPassword);

// Cerrar sesión
router.post("/logout", authenticateToken, authController.logout);

export default router;
