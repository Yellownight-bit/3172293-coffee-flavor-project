
import { supplierRepository } from "./supplier.repository.js";

export const supplierService = {
  async createSupplier(data) {
    return await supplierRepository.create(data);
  },

  async getAllSuppliers() {
    const suppliers = await supplierRepository.findAll();
    return suppliers;
  },

  async updateSupplier(id, data) {
    return await supplierRepository.update(id, data);
  },

  async updateSupplierStatus(id, is_active) {
    const updated = await supplierRepository.updateStatus(id, is_active);
    return updated;
  },
};
