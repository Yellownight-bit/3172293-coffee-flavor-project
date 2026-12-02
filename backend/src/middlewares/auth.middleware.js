// backend/src/middlewares/auth.middleware.js

import jwt from "jsonwebtoken";
import { authRepository } from "../features/auth/auth.repository.js";
import { sendError } from "../utils/sendError.js";

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "Token requerido",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Token inválido",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Token inválido o expirado",
    });
  }

  if (decoded.purpose) {
    return res.status(401).json({
      message: "Token inválido",
    });
  }

  try {
    const session = await authRepository.findSessionById(decoded.id);

    if (
      !session ||
      !session.is_active ||
      session.session_version !== decoded.ver
    ) {
      return res.status(401).json({
        message: "La sesión ya no es válida. Inicia sesión de nuevo.",
      });
    }

    req.user = {
      ...decoded,
      rol: session.rol,
    };

    next();
  } catch (error) {
    return sendError(res, error, "No fue posible verificar la sesión.");
  }
};
