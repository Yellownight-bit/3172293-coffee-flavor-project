
import { getAllSuppliers } from "@/features/suppliers/services/supplierServices";
import { getAllProducts } from "@/features/products/services/productServices";
import documentTypes from "@/data/selects/documentTypes.json";

export async function getDocumentTypes() {
  return documentTypes;
}

export async function getSupplierNames() {
  const suppliers = await getAllSuppliers();

  return suppliers
    .filter((supplier) => supplier.is_active)
    .map((supplier) => ({
      value: supplier.id,
      label: supplier.supplier_name,
      document: supplier.supplier_document_number,
    }));
}

export async function getProductOptions() {
  const products = await getAllProducts();

  return products
    .filter((product) => product.activo !== false)
    .map((product) => ({
      value: product.id,
      label: `${product.product_name} (${product.product_code})`,
      name: product.product_name,
    }));
}
