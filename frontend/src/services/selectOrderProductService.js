import { API_URL } from "@/features/config";

// Productos activos con su stock, para armar una orden (permiso create_order)
export const getOrderProducts = async () => {
  const token = sessionStorage.getItem("token");

  const response = await fetch(`${API_URL}/orders/options/products`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Error al obtener los productos");
  }

  return data;
};
