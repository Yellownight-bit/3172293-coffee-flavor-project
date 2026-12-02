//backend\src\features\support\support.service.js
import { supportRepository } from "./support.repository.js";
import { AppError } from "../../utils/AppError.js";
import { normalizeEmail } from "../../utils/normalizeEmail.js";

export const supportService = {
    async getSupportEmail() {
        const settings = await supportRepository.getSupportEmail();

        if (!settings) {
            throw new AppError("No existe una configuración de soporte", 404);
        }

        return settings;
    },

    async updateSupportEmail(email, userId) {
        if (!email || typeof email !== "string") {
            throw new AppError("Debes proporcionar un correo electrónico");
        }

        const normalizedEmail = normalizeEmail(email);

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            throw new AppError("El correo electrónico no es válido");
        }

        const updated = await supportRepository.updateSupportEmail(
            normalizedEmail,
            userId
        );

        if (!updated) {
            throw new AppError("No existe una configuración de soporte", 404);
        }

        return updated;
    },
};
