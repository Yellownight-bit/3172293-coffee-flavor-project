import bcrypt from "bcrypt";
import { userRepository } from "./user.repository.js";
import { authRepository } from "../auth/auth.repository.js";
import { AppError } from "../../utils/AppError.js";
import { normalizeEmail } from "../../utils/normalizeEmail.js";

const ADMIN_ROLE = "administrador";

// Error 403 con mensaje para el usuario
const forbidden = (message) => new AppError(message, 403);

// El rol de quien hace la petición viene del token (req.user)
const isAdmin = (requester) =>
    requester?.rol?.toLowerCase() === ADMIN_ROLE;

const isAdminAccount = (user) =>
    user?.rol?.toLowerCase() === ADMIN_ROLE || user?.is_superuser === true;

const MAX_ACTIVE_ADMINS = 2;

const isAdminRole = (rol) => rol?.toLowerCase() === ADMIN_ROLE;

const isActiveValue = (value) => value !== false && value !== "false";

// Solo se permiten 2 administradores activos (por ejemplo, gerente y subgerente)
const ensureAdminSlot = async (excludeUserId = null) => {
    const activeAdmins = await userRepository.countActiveAdmins(excludeUserId);

    if (activeAdmins >= MAX_ACTIVE_ADMINS) {
        throw new AppError(
            `Solo puede haber ${MAX_ACTIVE_ADMINS} administradores activos. Desactiva o cambia el rol de uno antes de asignar otro.`,
            409
        );
    }
};

export const userService = {

    // Crear usuario desde el panel
    async createUser(data, requester) {

        const acceptedDataPolicy =
            data.acceptedDataPolicy === true ||
            data.acceptedDataPolicy === "true";

        if (!acceptedDataPolicy) {
            throw new AppError(
                "Debes aceptar la política de tratamiento de datos personales."
            );
        }

        let safeData = { ...data };

        // Solo un administrador puede crear administradores o superusuarios
        if (!isAdmin(requester)) {
            if (data.rol?.toLowerCase() === ADMIN_ROLE) {
                throw forbidden(
                    "Solo un administrador puede asignar el rol administrador."
                );
            }

            safeData = { ...safeData, isSuperUser: false };
        }

        if (isAdminRole(safeData.rol) && isActiveValue(safeData.isActive)) {
            await ensureAdminSlot();
        }

        const hashedPassword = await bcrypt.hash(data.userPassword, 10);

        const userData = {
            ...safeData,
            userEmail: normalizeEmail(data.userEmail),
            confirmEmail: normalizeEmail(data.confirmEmail),
            acceptedDataPolicy,
            userPassword: hashedPassword,
        };

        return await userRepository.create(userData);
    },

    // Registro público desde el login: rol y estado siempre fijos,
    // sin importar lo que llegue en la petición
    async registerUser(data) {
        return await userService.createUser(
            {
                ...data,
                rol: "invitado",
                isStaff: false,
                isActive: true,
                isSuperUser: false,
            },
            null,
        );
    },

    async getAllUsers() {
        const users = await userRepository.findAll();
        return users;
    },

    async getMyProfile(id) {
        return await userRepository.findProfileById(id);
    },

    async updateUserStatus(id, is_active) {
        const currentUser = await userRepository.findProfileById(id);

        if (
            currentUser &&
            isAdminRole(currentUser.rol) &&
            !currentUser.is_active &&
            isActiveValue(is_active)
        ) {
            await ensureAdminSlot(id);
        }

        const updated = await userRepository.updateStatus(id, is_active);

        // Al desactivar un usuario se cierran sus sesiones abiertas
        if (updated && !updated.is_active) {
            await authRepository.incrementSessionVersion(id);
        }

        return updated;
    },

    // Editar usuario desde el panel
    async updateUser(id, data, requester) {

        const currentUser = await userRepository.findProfileById(id);

        if (!currentUser) {
            return null;
        }

        let safeData = { ...data };

        // Quien no es administrador no puede tocar cuentas de administrador
        // ni cambiar rol, superusuario o personal: se conservan los de la base
        if (!isAdmin(requester)) {
            if (isAdminAccount(currentUser)) {
                throw forbidden(
                    "Solo un administrador puede editar la cuenta de un administrador."
                );
            }

            safeData = {
                ...safeData,
                rol: currentUser.rol,
                isSuperUser: currentUser.is_superuser,
                isStaff: currentUser.is_staff,
            };
        }

        const wasActiveAdmin =
            isAdminRole(currentUser.rol) && currentUser.is_active;

        const willBeActiveAdmin =
            isAdminRole(safeData.rol) && isActiveValue(safeData.isActive);

        if (willBeActiveAdmin && !wasActiveAdmin) {
            await ensureAdminSlot(id);
        }

        let hashedPassword = null;

        if (
            data.userPassword &&
            data.userPassword.trim() !== ""
        ) {
            hashedPassword = await bcrypt.hash(data.userPassword, 10);
        }

        const acceptedDataPolicy =
            data.acceptedDataPolicy === true ||
            data.acceptedDataPolicy === "true";

        const userData = {
            ...safeData,
            userEmail: normalizeEmail(data.userEmail),
            confirmEmail: normalizeEmail(data.confirmEmail),
            acceptedDataPolicy,
            userPassword: hashedPassword,
        };

        const updatedUser = await userRepository.update(id, userData);

        // Si cambia el rol, la contraseña o se desactiva, el usuario debe iniciar sesión de nuevo
        if (
            updatedUser &&
            (updatedUser.rol !== currentUser.rol ||
                updatedUser.is_active !== currentUser.is_active ||
                hashedPassword)
        ) {
            await authRepository.incrementSessionVersion(id);
        }

        if (
            updatedUser?.rol?.toLowerCase() === ADMIN_ROLE &&
            currentUser.rol?.toLowerCase() !== ADMIN_ROLE
        ) {
            await userRepository.addToAdminGroup(id);
        }

        if (
            isAdminRole(currentUser.rol) &&
            updatedUser &&
            !isAdminRole(updatedUser.rol)
        ) {
            await userRepository.removeFromAdminGroup(id);
        }

        return updatedUser;
    },

    // Editar el perfil propio: rol, estado y permisos se conservan de la base
    async updateMyProfile(userId, data) {

        const currentUser = await userRepository.findProfileById(userId);

        if (!currentUser) {
            return null;
        }

        let hashedPassword = null;

        if (
            data.userPassword &&
            data.userPassword.trim() !== ""
        ) {
            hashedPassword = await bcrypt.hash(data.userPassword, 10);
        }

        const userData = {
            userName: data.userName,
            userEmail: normalizeEmail(data.userEmail),
            confirmEmail: normalizeEmail(data.confirmEmail),
            userPhone: data.userPhone,
            userAddress: data.userAddress,
            userDocumentTypes: data.userDocumentTypes,
            userDocumentNumber: data.userDocumentNumber,
            userImage: data.userImage,
            userPassword: hashedPassword,
            isStaff: currentUser.is_staff,
            isActive: currentUser.is_active,
            isSuperUser: currentUser.is_superuser,
            rol: currentUser.rol,
            acceptedDataPolicy: currentUser.accepted_data_policy,
        };

        const updatedUser = await userRepository.update(userId, userData);

        // Con contraseña nueva se cierran todas las sesiones, incluida la actual
        if (updatedUser && hashedPassword) {
            await authRepository.incrementSessionVersion(userId);
        }

        return updatedUser;
    },

    async getUsersForPermissions() {
        return await userRepository.getUsersForPermissions();
    },
};