
import { supplierRepository } from "./supplier.repository.js";
import { normalizeEmail } from "../../utils/normalizeEmail.js";

export const supplierService = {
  async createSupplier(data) {
    return await supplierRepository.create({
      ...data,
      supplierEmail: normalizeEmail(data.supplierEmail),
    });
  },

  async getAllSuppliers() {
    const suppliers = await supplierRepository.findAll();
    return suppliers;
  },

  async updateSupplier(id, data) {
    return await supplierRepository.update(id, {
      ...data,
      supplierEmail: normalizeEmail(data.supplierEmail),
    });
  },

  async updateSupplierStatus(id, is_active) {
    const updated = await supplierRepository.updateStatus(id, is_active);
    return updated;
  },
};
