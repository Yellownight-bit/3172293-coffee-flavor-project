
import { authService } from "./auth.service.js";
import { sendError } from "../../utils/sendError.js";

export const authController = {

    // Iniciar sesión
    async login(req, res) {
        try {
            const result = await authService.login(req.body, req.ip);

            res.status(200).json({
                message: "Login exitoso",
                ...result,
            });

        } catch (err) {
            return sendError(res, err, "No fue posible iniciar sesión. Intenta de nuevo.");
        }
    },

    // Solicitar recuperación de contraseña
    async recoverPassword(req, res) {
        try {
            const result = await authService.recoverPassword(req.body);

            res.status(200).json(result);

        } catch (err) {
            return sendError(res, err, "No fue posible enviar el código. Intenta más tarde.");
        }
    },

    // Verificar código de recuperación
    async verifyResetCode(req, res) {
        try {
            const result = await authService.verifyResetCode(req.body);

            res.status(200).json(result);

        } catch (err) {
            return sendError(res, err, "No fue posible verificar el código.");
        }
    },

    // Restablecer contraseña
    async resetPassword(req, res) {
        try {
            const result = await authService.resetPassword(req.body);

            res.status(200).json(result);

        } catch (err) {
            return sendError(res, err, "No fue posible restablecer la contraseña.");
        }
    },

    // Cerrar sesión
    async logout(req, res) {
        try {
            const result = await authService.logout(req.user.id);

            res.status(200).json(result);

        } catch (err) {
            return sendError(res, err, "No fue posible cerrar la sesión.");
        }
    },
};
