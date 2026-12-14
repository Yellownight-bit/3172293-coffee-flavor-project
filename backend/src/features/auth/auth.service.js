
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import { authRepository } from "./auth.repository.js";
import { AppError } from "../../utils/AppError.js";
import { transporter } from "../../config/mailer.js";

// Intentos fallidos desde un mismo origen (IP y correo)
const MAX_ORIGIN_ATTEMPTS = 3;
// Intentos fallidos sumando todos los orígenes
const MAX_ACCOUNT_ATTEMPTS = 10;
const LOCK_MINUTES = 15;
const MAX_TRACKED_ORIGINS = 10000;

// Intentos por origen: { attempts, lockedUntil }
const originAttempts = new Map();

const lockedAccountError = (minutes) =>
    new AppError(
        `Tu cuenta está bloqueada temporalmente. Intenta de nuevo en ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.`,
        429
    );

const originKey = (ip, email) =>
    `${ip}|${String(email || "").trim().toLowerCase()}`;

const originLockMinutes = (key) => {
    const entry = originAttempts.get(key);

    if (!entry?.lockedUntil) return 0;

    const remaining = entry.lockedUntil - Date.now();

    if (remaining <= 0) {
        originAttempts.delete(key);
        return 0;
    }

    return Math.ceil(remaining / 60000);
};

// Registra un intento fallido del origen; devuelve true si quedó bloqueado
const registerOriginFailure = (key) => {
    if (originAttempts.size >= MAX_TRACKED_ORIGINS) {
        const now = Date.now();

        for (const [storedKey, entry] of originAttempts) {
            if (!entry.lockedUntil || entry.lockedUntil <= now) {
                originAttempts.delete(storedKey);
            }
        }
    }

    const entry = originAttempts.get(key) || { attempts: 0, lockedUntil: null };

    entry.attempts += 1;

    if (entry.attempts >= MAX_ORIGIN_ATTEMPTS) {
        entry.attempts = 0;
        entry.lockedUntil = Date.now() + LOCK_MINUTES * 60 * 1000;
    }

    originAttempts.set(key, entry);

    return Boolean(entry.lockedUntil);
};

export const authService = {

    // Iniciar sesión
    async login({ email, password, acceptedDataPolicy }, ip) {
        const key = originKey(ip, email);

        const originMinutes = originLockMinutes(key);

        if (originMinutes > 0) {
            throw lockedAccountError(originMinutes);
        }

        const user = await authRepository.findByEmail(email);

        if (!user) {
            registerOriginFailure(key);
            throw new AppError("Credenciales inválidas", 401);
        }

        const lockMinutes = Number(user.lock_minutes);

        if (lockMinutes > 0) {
            throw lockedAccountError(lockMinutes);
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            const originLocked = registerOriginFailure(key);

            const { locked } = await authRepository.registerFailedLogin(
                user.id,
                MAX_ACCOUNT_ATTEMPTS,
                LOCK_MINUTES
            );

            if (originLocked || locked) {
                throw lockedAccountError(LOCK_MINUTES);
            }

            throw new AppError("Credenciales inválidas", 401);
        }

        originAttempts.delete(key);

        if (user.failed_login_attempts > 0) {
            await authRepository.resetFailedLogins(user.id);
        }

        if (!user.is_active) {
            throw new AppError("Usuario inactivo", 403);
        }

        // Verificar aceptación de la política
        if (!user.accepted_data_policy) {
            if (acceptedDataPolicy !== true) {
                throw new AppError(
                    "Debes aceptar la política de tratamiento de datos personales."
                );
            }

            const acceptance = await authRepository.acceptDataPolicy(user.id);

            user.accepted_data_policy = acceptance.accepted_data_policy;
            user.data_policy_accepted_at = acceptance.data_policy_accepted_at;
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.user_email,
                rol: user.rol,
                ver: user.session_version,
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES },
        );

        return {
            token,
            user: {
                id: user.id,
                email: user.user_email,
                rol: user.rol,
                acceptedDataPolicy: user.accepted_data_policy,
                dataPolicyAcceptedAt: user.data_policy_accepted_at,
            },
        };
    },

    // Solicitar recuperación de contraseña
    async recoverPassword({ email }) {
        if (!email) {
            throw new AppError("Ingresa tu correo electrónico");
        }

        const user = await authRepository.findByEmail(email);

        // Respuesta genérica para no revelar si existe el correo
        if (!user) {
            return {
                message: "Si el correo está registrado, recibirás un código de recuperación.",
            };
        }

        // Invalidar códigos anteriores
        await authRepository.invalidateResetTokens(user.id);

        // Generar código aleatorio de seis dígitos
        const code = crypto.randomInt(100000, 1000000).toString();

        // Generar hash del código
        const codeHash = crypto
            .createHash("sha256")
            .update(code)
            .digest("hex");

        // Guardar el código en la base de datos
        await authRepository.createResetToken(user.id, codeHash);

        // Enviar código por correo electrónico
        await transporter.sendMail({
            from: `"Coffee Flavor" <${process.env.EMAIL_USER}>`,
            to: user.user_email,
            subject: "Recuperación de contraseña - Coffee Flavor",
            text: `Tu código de recuperación es: ${code}. Tiene una vigencia de 10 minutos.`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Recuperación de contraseña</h2>
                    <p>Hemos recibido una solicitud para recuperar tu contraseña.</p>
                    <p>Tu código de verificación es:</p>
                    <h1 style="letter-spacing: 8px;">${code}</h1>
                    <p>Este código tiene una vigencia de 10 minutos.</p>
                    <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
                    <strong>Coffee Flavor</strong>
                </div>
            `,
        });

        return {
            message: "Si el correo está registrado, recibirás un código de recuperación.",
        };
    },

    // Verificar código de recuperación
    async verifyResetCode({ email, code }) {
        if (!email || !code) {
            throw new AppError("Ingresa el correo y el código de verificación");
        }

        if (!/^\d{6}$/.test(code)) {
            throw new AppError("El código debe tener seis dígitos");
        }

        const user = await authRepository.findByEmail(email);

        if (!user) {
            throw new AppError("Código inválido o expirado");
        }

        const resetToken = await authRepository.findValidResetToken(user.id);

        if (!resetToken) {
            throw new AppError("Código inválido o expirado");
        }

        // Contabilizar el intento de verificación
        await authRepository.incrementResetAttempts(resetToken.id);

        // Calcular hash del código recibido
        const codeHash = crypto
            .createHash("sha256")
            .update(code)
            .digest("hex");

        const isValid = crypto.timingSafeEqual(
            Buffer.from(codeHash, "hex"),
            Buffer.from(resetToken.code_hash, "hex"),
        );

        if (!isValid) {
            throw new AppError("Código inválido o expirado");
        }

        // Marcar el código como utilizado
        await authRepository.markResetTokenUsed(resetToken.id);

        // Generar autorización temporal para cambiar la contraseña
        const resetTokenJWT = jwt.sign(
            {
                id: user.id,
                purpose: "password_reset",
            },
            process.env.JWT_SECRET,
            { expiresIn: "5m" },
        );

        return {
            message: "Código verificado correctamente",
            resetToken: resetTokenJWT,
        };
    },

    // Restablecer contraseña
    async resetPassword({ resetToken, password }) {
        if (!resetToken || !password) {
            throw new AppError("Completa todos los campos");
        }

        if (password.length < 8) {
            throw new AppError("La contraseña debe tener mínimo 8 caracteres");
        }

        let decoded;

        try {
            decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
        } catch {
            throw new AppError("La autorización ha expirado o no es válida", 401);
        }

        if (decoded.purpose !== "password_reset") {
            throw new AppError("Autorización inválida", 401);
        }

        // Cifrar la nueva contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Actualizar contraseña del usuario
        await authRepository.updatePassword(decoded.id, passwordHash);

        await authRepository.resetFailedLogins(decoded.id);

        await authRepository.incrementSessionVersion(decoded.id);

        return {
            message: "Contraseña restablecida correctamente",
        };
    },

    // Cerrar sesión: los tokens emitidos dejan de ser válidos
    async logout(userId) {
        await authRepository.incrementSessionVersion(userId);

        return {
            message: "Sesión cerrada correctamente",
        };
    },
};
