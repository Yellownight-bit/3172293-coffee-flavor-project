
import { inventoryRepository } from "./inventory.repository.js";
import { AppError } from "../../utils/AppError.js";

// El NIT se toma del proveedor elegido, no de lo que llegue en el formulario
const withSupplierNit = async (data) => {
  const supplier = await inventoryRepository.findSupplierById(
    data.productSupplierNames
  );

  if (!supplier) {
    throw new AppError("El proveedor seleccionado no existe.");
  }

  return {
    ...data,
    productSupplierNit: supplier.supplier_document_number || "",
  };
};

export const inventoryService = {
  async createInventory(data) {
    return await inventoryRepository.create(await withSupplierNit(data));
  },

  async getAllInventory() {
    return await inventoryRepository.findAll();
  },

  async updateInventory(id, data) {
    return await inventoryRepository.update(id, await withSupplierNit(data));
  },
};
