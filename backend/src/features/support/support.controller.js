
import { supportService } from "./support.service.js";
import { sendError } from "../../utils/sendError.js";

export const supportController = {
    async getSupportEmail(req, res) {
        try {
            const settings = await supportService.getSupportEmail();

            return res.status(200).json(settings);
        } catch (error) {
            return sendError(res, error, "No fue posible cargar el correo de soporte.");
        }
    },

    async updateSupportEmail(req, res) {
        try {
            const { supportEmail } = req.body;

            const updated = await supportService.updateSupportEmail(
                supportEmail,
                req.user.id
            );

            return res.status(200).json({
                message: "Correo de soporte actualizado correctamente",
                settings: updated,
            });
        } catch (error) {
            return sendError(res, error, "No fue posible actualizar el correo de soporte.");
        }
    },
};
