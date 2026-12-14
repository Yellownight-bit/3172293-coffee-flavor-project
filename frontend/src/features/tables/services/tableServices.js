import { API_URL } from "@/features/config";

const TABLES_URL = `${API_URL}/tables`;

const request = async (url, options, fallbackMessage) => {
  const token = sessionStorage.getItem("token");

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || fallbackMessage);
  }

  return data;
};

export function getAllTables() {
  return request(TABLES_URL, { method: "GET" }, "Error al obtener las mesas");
}

export function createTable({ tableNumber, capacity }) {
  return request(
    TABLES_URL,
    { method: "POST", body: JSON.stringify({ tableNumber, capacity }) },
    "Error al crear la mesa"
  );
}

export function updateTable(id, { tableNumber, capacity }) {
  return request(
    `${TABLES_URL}/${id}`,
    { method: "PUT", body: JSON.stringify({ tableNumber, capacity }) },
    "Error al actualizar la mesa"
  );
}

export function updateTableStatus(id, is_active) {
  return request(
    `${TABLES_URL}/${id}`,
    { method: "PATCH", body: JSON.stringify({ is_active }) },
    "Error al cambiar el estado de la mesa"
  );
}
