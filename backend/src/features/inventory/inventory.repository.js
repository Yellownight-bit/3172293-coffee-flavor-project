
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

// Suma o resta unidades al stock del producto; nunca permite stock negativo
const adjustProductStock = async (client, productId, delta) => {
  if (!productId || delta === 0) return;

  const result = await client.query(
    `
      UPDATE products
      SET product_quantity = COALESCE(product_quantity, 0) + $2
      WHERE id = $1
      RETURNING product_quantity;
    `,
    [productId, delta]
  );

  if (result.rows[0] && result.rows[0].product_quantity < 0) {
    throw new AppError(
      "No se puede: el stock del producto quedaría negativo.",
      409
    );
  }
};

// Cantidad con la que una entrada aporta al stock (solo si está activa)
const stockContribution = (entry) =>
  entry && entry.is_active && entry.product_id
    ? { [entry.product_id]: Number(entry.product_quantity) }
    : {};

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
      RETURNING id, product_id, product_quantity, is_active;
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

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const result = await client.query(query, values);
      const entry = result.rows[0];

      if (entry.is_active) {
        await adjustProductStock(client, entry.product_id, entry.product_quantity);
      }

      await client.query("COMMIT");

      return { id: entry.id };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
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

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const previousResult = await client.query(
        `
          SELECT product_id, product_quantity, is_active
          FROM inventory
          WHERE id = $1
          FOR UPDATE;
        `,
        [id]
      );

      const previous = previousResult.rows[0];

      if (!previous) {
        await client.query("ROLLBACK");
        return null;
      }

      const result = await client.query(query, values);
      const updated = result.rows[0];

      // Diferencia neta por producto: se quita lo que aportaba y se suma lo nuevo
      const deltas = {};

      Object.entries(stockContribution(previous)).forEach(([productKey, quantity]) => {
        deltas[productKey] = (deltas[productKey] || 0) - quantity;
      });

      Object.entries(stockContribution(updated)).forEach(([productKey, quantity]) => {
        deltas[productKey] = (deltas[productKey] || 0) + quantity;
      });

      for (const [productKey, delta] of Object.entries(deltas)) {
        await adjustProductStock(client, Number(productKey), delta);
      }

      await client.query("COMMIT");

      return updated;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};
