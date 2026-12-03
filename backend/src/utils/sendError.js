// backend/src/utils/sendError.js
// Respuesta de error única para todos los controllers:
// - AppError: se muestra su mensaje con su código.
// - Errores conocidos de PostgreSQL: se traducen a un mensaje claro.
// - Cualquier otro: el detalle solo va a la consola del servidor
//   y el usuario recibe un mensaje genérico.

import { AppError } from "./AppError.js";

// Datos repetidos (código 23505): mensaje según la restricción que falló
const DUPLICATE_MESSAGES = [
    { key: "user_email", message: "El correo ya está registrado." },
    { key: "user_document_number", message: "El número de documento ya está registrado." },
    { key: "supplier_email", message: "El correo del proveedor ya está registrado." },
    { key: "supplier_document_number", message: "El documento del proveedor ya está registrado." },
    { key: "product_code", message: "El código del producto ya existe." },
    { key: "unique_open_order_per_table", message: "La mesa ya tiene una orden abierta." },
    { key: "restaurant_tables_table_number", message: "Ya existe una mesa con ese número." },
];

// Otros errores comunes de PostgreSQL
const DATABASE_ERRORS = {
    "23502": "Faltan datos obligatorios.",
    "23503": "Uno de los datos seleccionados no existe.",
    "22P02": "Hay datos con un formato inválido.",
    "22007": "Hay una fecha con un formato inválido.",
    "22008": "Hay una fecha fuera de rango.",
    "22001": "Uno de los datos es demasiado largo.",
};

const DEFAULT_MESSAGE = "Ocurrió un error inesperado. Intenta de nuevo.";

export const sendError = (res, error, fallbackMessage = DEFAULT_MESSAGE) => {
    // Errores nuestros: el mensaje ya es para el usuario
    if (error instanceof AppError) {
        return res.status(error.status).json({ error: error.message });
    }

    // Dato repetido
    if (error?.code === "23505") {
        const duplicate = DUPLICATE_MESSAGES.find(({ key }) =>
            error.constraint?.includes(key)
        );

        return res.status(409).json({
            error: duplicate?.message || "Ya existe un registro con esos datos.",
        });
    }

    // Otros errores conocidos de la base de datos
    if (DATABASE_ERRORS[error?.code]) {
        console.error(fallbackMessage, error);

        return res.status(400).json({ error: DATABASE_ERRORS[error.code] });
    }

    // Error técnico: el detalle solo en la consola del servidor
    console.error(fallbackMessage, error);

    return res.status(500).json({ error: fallbackMessage });
};