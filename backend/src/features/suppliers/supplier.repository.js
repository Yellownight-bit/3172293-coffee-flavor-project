
import { pool } from "../../config/db.js";

// supplied_products llega como texto JSON desde el formulario: se guarda como lista
const toSuppliedProductsJson = (suppliedProducts) => {
  if (Array.isArray(suppliedProducts)) {
    return JSON.stringify(suppliedProducts);
  }

  try {
    const parsed = JSON.parse(suppliedProducts || "[]");

    return JSON.stringify(Array.isArray(parsed) ? parsed : []);
  } catch {
    return "[]";
  }
};

export const supplierRepository = {
  async create(supplierData) {
    const {
      supplierName,
      supplierEmail,
      supplierPhone,
      supplierDocumentType,
      supplierDocumentNumber,
      supplierAddress,
      observations,
      supplierImage,
      isActive,
      suppliedProducts,
    } = supplierData;

    const query = `
      INSERT INTO suppliers (
        supplier_name,
        supplier_email,
        supplier_phone,
        supplier_document_type,
        supplier_document_number,
        supplier_address,
        observations,
        supplier_image,
        is_active,
        supplied_products
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id;
    `;

    const values = [
      supplierName,
      supplierEmail,
      supplierPhone,
      supplierDocumentType,
      supplierDocumentNumber,
      supplierAddress,
      observations || null,
      supplierImage || null,
      isActive,
      toSuppliedProductsJson(suppliedProducts),
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  },

  async findAll() {
    const query = `
      SELECT
        id,
        supplier_name,
        supplier_email,
        supplier_phone,
        supplier_document_type,
        supplier_document_number,
        supplier_address,
        observations,
        supplier_image,
        is_active,
        supplied_products
      FROM suppliers
      ORDER BY id ASC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  async update(id, supplierData) {
    const {
      supplierName,
      supplierEmail,
      supplierPhone,
      supplierDocumentType,
      supplierDocumentNumber,
      supplierAddress,
      observations,
      supplierImage,
      isActive,
      suppliedProducts,
    } = supplierData;

    const query = `
      UPDATE suppliers
      SET
        supplier_name = $1,
        supplier_email = $2,
        supplier_phone = $3,
        supplier_document_type = $4,
        supplier_document_number = $5,
        supplier_address = $6,
        observations = $7,
        supplier_image = COALESCE($8, supplier_image),
        is_active = $9,
        supplied_products = $10
      WHERE id = $11
      RETURNING
        id,
        supplier_name,
        supplier_email,
        supplier_phone,
        supplier_document_type,
        supplier_document_number,
        supplier_address,
        observations,
        supplier_image,
        is_active,
        supplied_products;
    `;

    const values = [
      supplierName,
      supplierEmail,
      supplierPhone,
      supplierDocumentType,
      supplierDocumentNumber,
      supplierAddress,
      observations || null,
      supplierImage,
      isActive,
      toSuppliedProductsJson(suppliedProducts),
      id,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  },

  async updateStatus(id, is_active) {
    const query = `
      UPDATE suppliers
      SET is_active = $1
      WHERE id = $2
      RETURNING
        id,
        supplier_name,
        supplier_email,
        supplier_phone,
        supplier_document_type,
        supplier_document_number,
        supplier_address,
        observations,
        supplier_image,
        is_active,
        supplied_products;
    `;

    const values = [is_active, id];

    const result = await pool.query(query, values);

    return result.rows[0];
  },
};
