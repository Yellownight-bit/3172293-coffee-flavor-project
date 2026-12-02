
import { userService } from "./user.service.js";
import { sendError } from "../../utils/sendError.js";

export const userController = {

    // Crear usuario desde el panel (con token y permiso create_user)
    async create(req, res) {
        try {
            const userData = {
                ...req.body,
                userImage: req.files?.[0]
                    ? `/uploads/users/${req.files[0].filename}`
                    : null,
            };

            const user = await userService.createUser(userData, req.user);

            return res.status(201).json({
                message: "Usuario creado correctamente",
                userId: user.id,
            });

        } catch (err) {
            return sendError(res, err, "No fue posible crear el usuario.");
        }
    },

    // Registro público desde el login (sin token): rol fijo invitado
    async register(req, res) {
        try {
            const userData = {
                ...req.body,
                userImage: req.files?.[0]
                    ? `/uploads/users/${req.files[0].filename}`
                    : null,
            };

            const user = await userService.registerUser(userData);

            return res.status(201).json({
                message: "Usuario creado correctamente",
                userId: user.id,
            });

        } catch (err) {
            return sendError(res, err, "No fue posible crear la cuenta.");
        }
    },

    async getAll(req, res) {
        try {
            const users = await userService.getAllUsers();

            return res.status(200).json(users);
        } catch (err) {
            return sendError(res, err, "No fue posible cargar los usuarios.");
        }
    },

    async getMyProfile(req, res) {
        try {
            const user = await userService.getMyProfile(req.user.id);

            if (!user) {
                return res.status(404).json({
                    error: "Usuario no encontrado",
                });
            }

            return res.status(200).json(user);

        } catch (error) {
            console.error("Error obteniendo el perfil:", error);

            return res.status(500).json({
                error: "Error obteniendo el perfil del usuario",
            });
        }
    },

    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { is_active } = req.body;

            const updatedUser = await userService.updateUserStatus(id, is_active);

            return res.status(200).json({
                message: "Estado actualizado",
                user: updatedUser
            });
        } catch (error) {
            return sendError(res, error, "No fue posible cambiar el estado del usuario.");
        }
    },

 async update(req, res) {
        try {
            const { id } = req.params;

            const userData = {
                ...req.body,
            };

            if (req.files?.[0]) {
                userData.userImage = `/uploads/users/${req.files[0].filename}`;
            }

            const updatedUser = await userService.updateUser(id, userData, req.user);

            if (!updatedUser) {
                return res.status(404).json({
                    error: "Usuario no encontrado",
                });
            }

            return res.status(200).json({
                message: "Usuario actualizado correctamente",
                user: updatedUser,
            });

        } catch (error) {
            return sendError(res, error, "No fue posible actualizar el usuario.");
        }
    },

    async updateMyProfile(req, res) {
        try {
            const userData = {
                ...req.body,
            };

            if (req.files?.[0]) {
                userData.userImage = `/uploads/users/${req.files[0].filename}`;
            }

            const updatedUser = await userService.updateMyProfile(req.user.id, userData);

            if (!updatedUser) {
                return res.status(404).json({
                    error: "Usuario no encontrado",
                });
            }

            return res.status(200).json({
                message: "Perfil actualizado correctamente",
                passwordChanged: Boolean(userData.userPassword?.trim()),
            });

        } catch (error) {
            return sendError(res, error, "No fue posible actualizar tu perfil.");
        }
    },

    async getUsersForPermissions(req, res) {
        try {
            const users = await userService.getUsersForPermissions();

            res.status(200).json(users);
        } catch (error) {
            console.error("Error obteniendo usuarios para permisos:", error);

            res.status(500).json({
                error: "Error obteniendo usuarios",
            });
        }
    },
};
