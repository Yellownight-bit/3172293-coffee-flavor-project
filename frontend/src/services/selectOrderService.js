import { API_URL } from "@/features/config";

// Mesas habilitadas del restaurante (las configura el administrador en "Mesas")
export const getOrderTables = async () => {
  const token = sessionStorage.getItem("token");

  const response = await fetch(`${API_URL}/orders/options/tables`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al obtener las mesas");
  }

  return data.map((table) => ({
    value: table.table_number,
    label: `Mesa ${table.table_number}`,
    capacity: table.capacity,
  }));
};
