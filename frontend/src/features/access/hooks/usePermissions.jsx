// Hook usePermissions
// Consulta varios permisos del usuario actual y guarda las respuestas en memoria:
// si 50 filas de una tabla piden "update_user", se hace UNA sola petición.
// La memoria se separa por token, así un nuevo inicio de sesión vuelve a consultar.
import { useEffect, useState } from "react";
import { checkUserPermission } from "@/features/access/services/permissionService";

// Memoria compartida: "token:permiso" -> Promise<boolean>
const cache = new Map();

const getPermission = (code) => {
  const key = `${sessionStorage.getItem("token") ?? ""}:${code}`;

  if (!cache.has(key)) {
    const request = checkUserPermission(code).catch((error) => {
      console.error(`Error verificando el permiso ${code}:`, error);
      cache.delete(key); // Permite reintentar en la próxima consulta
      return false;
    });
    cache.set(key, request);
  }

  return cache.get(key);
};

// Limpia la memoria (útil después de cambiar permisos)
export function clearPermissionsCache() {
  cache.clear();
}

export default function usePermissions(codes = []) {
  // Clave estable para no repetir la consulta en cada render
  const codesKey = codes.filter(Boolean).join(",");
  const [state, setState] = useState({ key: null, permissions: {} });

  useEffect(() => {
    let cancelled = false;
    const list = codesKey ? codesKey.split(",") : [];

    Promise.all(list.map(getPermission)).then((results) => {
      if (cancelled) return;
      setState({
        key: codesKey,
        permissions: Object.fromEntries(list.map((code, i) => [code, results[i] === true])),
      });
    });

    return () => {
      cancelled = true;
    };
  }, [codesKey]);

  return {
    permissions: state.permissions,
    loaded: state.key === codesKey,
  };
}