// Servicio de soporte
// Consulta y actualiza el correo de soporte del sistema.
// Lo usan SupportContact (todos los usuarios) y MyProfile (solo administrador).
import { API_URL } from "@/features/config";

const SUPPORT_URL = `${API_URL}/support`;

// Obtener el correo de soporte (no necesita token)
export async function getSupportEmail() {
    const response = await fetch(SUPPORT_URL);

    if (!response.ok) {
        throw new Error("No se pudo consultar el correo de soporte.");
    }

    const data = await response.json();

    return data.support_email || "";
}

// Actualizar el correo de soporte (solo administrador)
export async function updateSupportEmail(supportEmail) {
    const token = sessionStorage.getItem("token");

    const response = await fetch(SUPPORT_URL, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ supportEmail }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error ||
            data.message ||
            "No fue posible actualizar el correo de soporte."
        );
    }

    return data.settings?.support_email || supportEmail;
}