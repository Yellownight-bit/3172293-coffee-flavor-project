// backend/src/middlewares/rateLimit.middleware.js
// Limita cuántas solicitudes se aceptan por clave en una ventana de tiempo.
// La clave la define cada ruta (por ejemplo, IP o IP y correo).
// El conteo vive en memoria y se reinicia al reiniciar el servidor.

const MAX_KEYS = 10000;

const minutesLabel = (minutes) =>
  `${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;

export const rateLimit = ({ max, windowMinutes, keyOf }) => {
  const hits = new Map();
  const windowMs = windowMinutes * 60 * 1000;

  const removeExpired = (now) => {
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  };

  return (req, res, next) => {
    const now = Date.now();
    const key = keyOf(req);

    let entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      if (hits.size >= MAX_KEYS) removeExpired(now);

      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    if (entry.count >= max) {
      const minutes = Math.ceil((entry.resetAt - now) / 60000);

      return res.status(429).json({
        error: `Demasiadas solicitudes. Intenta de nuevo en ${minutesLabel(minutes)}.`,
      });
    }

    entry.count += 1;

    next();
  };
};

// Correo normalizado del cuerpo de la solicitud
export const emailOf = (req) =>
  String(req.body?.email || "").trim().toLowerCase();
