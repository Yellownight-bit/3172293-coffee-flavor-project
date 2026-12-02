// backend/src/utils/AppError.js
// Error "nuestro": su mensaje está pensado para el usuario y se puede mostrar tal cual.
// Ejemplo: throw new AppError("Credenciales inválidas", 401);

export class AppError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.name = "AppError";
        this.status = status;
    }
};