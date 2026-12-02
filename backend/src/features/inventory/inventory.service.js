
import { inventoryRepository } from "./inventory.repository.js";
import { AppError } from "../../utils/AppError.js";

// El NIT y el nombre del producto se toman de la base, no del formulario
const withRelatedData = async (data) => {
  const supplier = await inventoryRepository.findSupplierById(
    data.productSupplierNames
  );

  if (!supplier) {
    throw new AppError("El proveedor seleccionado no existe.");
  }

  const product = await inventoryRepository.findProductById(data.productId);

  if (!product) {
    throw new AppError("El producto seleccionado no existe.");
  }

  return {
    ...data,
    productName: product.product_name,
    productSupplierNames: String(supplier.id),
    productSupplierNit: supplier.supplier_document_number || "",
  };
};

export const inventoryService = {
  async createInventory(data) {
    return await inventoryRepository.create(await withRelatedData(data));
  },

  async getAllInventory() {
    return await inventoryRepository.findAll();
  },

  async updateInventory(id, data) {
    return await inventoryRepository.update(id, await withRelatedData(data));
  },
};
