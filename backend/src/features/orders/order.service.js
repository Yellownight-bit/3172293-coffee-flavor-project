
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

  async updateOrder(id, data, user) {
    const orderData = { ...data };

    if (user.rol?.toLowerCase().trim() === "mesero") {
      orderData.waiter = user.id;
    }

    return await orderRepository.update(id, orderData);
  },

  async updateOrderStatus(id, status) {
    return await orderRepository.updateStatus(id, status);
  },
};
