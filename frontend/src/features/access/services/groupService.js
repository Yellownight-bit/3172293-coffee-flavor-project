// frontend/src/features/access/services/groupService.js

import { API_URL } from "@/features/config";

const GROUPS_URL = `${API_URL}/groups`;

export async function getGroups() {
    const token = sessionStorage.getItem("token");

    const response = await fetch(GROUPS_URL, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Error obteniendo grupos");
    }

    return response.json();
}

// Función para actualizar permisos.
export async function updateGroupPermissions(groupId, permissionIds) {
    const token = sessionStorage.getItem("token");

    const response = await fetch(`${GROUPS_URL}/${groupId}/permissions`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            permissionIds,
        }),
    });

    if (!response.ok) {
        throw new Error("Error actualizando permisos del grupo")
    }

    return response.json();
}