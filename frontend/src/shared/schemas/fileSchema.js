// src/shared/schemas/fileSchema.js
import { z } from "zod";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf",
];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const fileList = z
    .array(
        z
            .instanceof(File)
            .refine((f) => ACCEPTED_TYPES.includes(f.type), "Tipo inválido")
            .refine((f) => f.size <= MAX_SIZE, "Máx 10MB"),
    )
    .max(12, "Máx 12 archivos");

export const fileSchema = z.object({
    files: fileList.min(1, "Requerido"),
});

// Imagen opcional: acepta la lista vacía
export const optionalFilesSchema = fileList.optional();
