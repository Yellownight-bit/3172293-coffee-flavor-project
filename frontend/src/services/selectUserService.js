import { API_URL } from "@/features/config";

// Meseros activos para asignar a una orden (permiso create_order)
export const getOrderUsers = async () => {
  const token = sessionStorage.getItem("token");

  const response = await fetch(`${API_URL}/orders/options/waiters`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al obtener los meseros");
  }

  return data.map((user) => ({
    value: user.id,
    label: user.user_name,
  }));
};
