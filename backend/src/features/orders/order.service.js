
import { orderRepository } from "./order.repository.js";

export const orderService = {
  async createOrder(data, user) {
    const orderData = { ...data };

    if (user.rol?.toLowerCase().trim() === "mesero") {
      orderData.waiter = user.id;
    }

    return await orderRepository.create(orderData);
  },

  async getAllOrders() {
    const orders = await orderRepository.findAll();

    return orders;
  },

  // El mesero responsable se asigna al crear y no cambia al editar
  async updateOrder(id, data) {
    return await orderRepository.update(id, data);
  },

  async updateOrderStatus(id, status) {
    return await orderRepository.updateStatus(id, status);
  },
};
