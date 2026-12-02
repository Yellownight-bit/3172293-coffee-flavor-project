
import { getAllSuppliers } from "@/features/suppliers/services/supplierServices";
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
