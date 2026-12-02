// backend/src/middlewares/role.middleware.js
// Permite el paso solo a los usuarios con el rol indicado.
// El rol se lee del token (firmado por el servidor), no de lo que envía el cliente.
// Se usa después de authenticateToken.

export const requireRole = (...allowedRoles) => {
  const roles = allowedRoles.map((role) => role.toLowerCase());

  return (req, res, next) => {
    const userRole = req.user?.rol?.toLowerCase();

    if (!userRole) {
      return res.status(401).json({
        message: "Usuario no autenticado",
      });
    }

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        message: "No tiene permisos para realizar esta acción",
      });
    }

    next();
  };
};