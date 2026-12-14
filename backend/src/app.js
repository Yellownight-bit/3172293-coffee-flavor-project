
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { sendError } from "./utils/sendError.js";

// Importamos las rutas del feature
import userRoutes from "./features/users/user.routes.js";
import authRoutes from "./features/auth/auth.routes.js";
import supplierRoutes from "./features/suppliers/supplier.routes.js";
import inventoryRoutes from "./features/inventory/inventory.routes.js";
import productRoutes from "./features/products/product.routes.js";
import orderRoutes from "./features/orders/order.routes.js";
import accessRoutes from "./features/access/access.routes.js";
import groupsRoutes from "./features/groups/groups.routes.js";
import permissionsRoutes from "./features/permissions/permissions.routes.js";
import supportRoutes from "./features/support/support.routes.js";
import tableRoutes from "./features/tables/table.routes.js";

// Creamos la instancia principal de Express
const app = express();

// Obtenemos la ruta del directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware de CORS
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));

// Middleware para procesar JSON
app.use(express.json());

// Servir archivos estáticos de uploads
app.use(
    "/uploads",
    express.static(path.resolve(__dirname, "../uploads"))
);

// Registro de rutas
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/groups", groupsRoutes);
app.use("/api/permissions", permissionsRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/tables", tableRoutes);

// Rutas de la API que no existen: respuesta en JSON, no en HTML
app.use("/api", (req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
});

// Manejador final de errores: nunca muestra el stack ni rutas del servidor.
// Express lo reconoce porque recibe 4 parámetros (aunque no se use next).
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    // JSON mal formado en el body
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "La solicitud tiene un formato inválido.",
        });
    }

    // Errores al subir archivos (multer)
    if (err instanceof multer.MulterError) {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "La imagen supera el tamaño máximo de 10 MB."
                : "No fue posible subir el archivo.";

        return res.status(400).json({ error: message });
    }

    return sendError(res, err);
});

// Exportamos la aplicación
export default app;
