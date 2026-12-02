import { API_URL } from "@/features/config";

// Invalida el token en el servidor; si falla, la sesión se limpia igual en el navegador
export async function revokeSession(token = sessionStorage.getItem("token")) {
  if (!token) return;

  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    console.error("No fue posible cerrar la sesión en el servidor:", error);
  }
}

export async function logout() {
  await revokeSession();
  sessionStorage.clear();
}
