
import { pool } from "../../config/db.js";

export const inventoryRepository = {
  async create(inventoryData) {
    const {
      productName,
      productId,
      productQuantity,
      productSupplierNames,
      productSupplierNit,
      productDescription,
      productPrice,
      productEntryDate,
      productImage,
      isActive,
      isStaff,
    } = inventoryData;

    const query = `
      INSERT INTO inventory (
        product_name,
        product_id,
        product_quantity,
        product_supplier_names,
        product_supplier_nit,
        product_description,
        product_price,
        product_entry_date,
        product_image,
        is_active,
        is_staff,
        supplier_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id;
    `;

    const values = [
      productName,
      Number(productId),
      Number(productQuantity),
      productSupplierNames,
      productSupplierNit,
      productDescription || null,
      Number(productPrice),
      productEntryDate,
      productImage || null,
      isActive,
      isStaff,
      Number(productSupplierNames),
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  },

  async findAll() {
    const query = `
      SELECT
        i.*,
        s.supplier_name,
        p.product_code
      FROM inventory i
      LEFT JOIN suppliers s
        ON s.id = i.supplier_id
      LEFT JOIN products p
        ON p.id = i.product_id
      ORDER BY i.id ASC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  async findProductById(productId) {
    const query = `
      SELECT
        id,
        product_name,
        product_code
      FROM products
      WHERE id = $1
      LIMIT 1;
    `;

    const result = await pool.query(query, [Number(productId)]);

    return result.rows[0];
  },

  async findSupplierById(supplierId) {
    const query = `
      SELECT
        id,
        supplier_name,
        supplier_document_number
      FROM suppliers
      WHERE id::text = $1
      LIMIT 1;
    `;

    const result = await pool.query(query, [String(supplierId)]);

    return result.rows[0];
  },

  async update(id, inventoryData) {
    const {
      productName,
      productId,
      productQuantity,
      productSupplierNames,
      productSupplierNit,
      productDescription,
      productPrice,
      productEntryDate,
      productImage,
      isActive,
      isStaff,
    } = inventoryData;

    const query = `
      UPDATE inventory
      SET
        product_name = $1,
        product_id = $2,
        product_quantity = $3,
        product_supplier_names = $4,
        product_supplier_nit = $5,
        product_description = $6,
        product_price = $7,
        product_entry_date = $8,
        product_image = COALESCE($9, product_image),
        is_active = $10,
        is_staff = $11,
        supplier_id = $12
      WHERE id = $13
      RETURNING *;
    `;

    const values = [
      productName,
      Number(productId),
      Number(productQuantity),
      productSupplierNames,
      productSupplierNit,
      productDescription || null,
      Number(productPrice),
      productEntryDate,
      productImage || null,
      isActive,
      isStaff,
      Number(productSupplierNames),
      id,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  },
};
