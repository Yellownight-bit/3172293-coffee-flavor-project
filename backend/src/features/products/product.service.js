import { productRepository } from "./product.repository.js";

export const productService = {
  async createProduct(data) {
    return await productRepository.create(data);
  },

  async getAllProducts() {
    return await productRepository.findAll();
  },

  async getMenuProducts() {
    return await productRepository.findMenu();
  },

  async updateProduct(id, data) {
    return await productRepository.update(id, data);
  },
};