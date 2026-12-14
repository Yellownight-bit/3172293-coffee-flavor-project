import { pool } from "../../config/db.js";

export const productRepository = {
  async create(productData) {
    const {
      productName,
      productCategory,
      productPrice,
      productDescription,
      productId,
      productSupplierNames,
      shippingDate,
      nuevo,
      incluido,
      agotable,
      oferta,
      envio,
      activo,
      destacado,
      importado,
      devoluciones,
      productImage,
    } = productData;

    const query = `
      INSERT INTO products (
        product_name,
        product_category,
        product_price,
        product_description,
        product_code,
        product_supplier_names,
        product_quantity,
        shipping_date,
        nuevo,
        incluido,
        agotable,
        oferta,
        envio,
        activo,
        destacado,
        importado,
        devoluciones,
        product_image,
        supplier_id
      )
      VALUES (
        $1, $2, $3, $4, $5, $6::text, $7, $8, $9,
        $10, $11, $12, $13, $14, $15, $16, $17, $18,
        (SELECT id FROM suppliers WHERE id::text = $6::text)
      )
      RETURNING id;
    `;

    const values = [
      productName,
      productCategory,
      Number(productPrice),
      productDescription || null,
      productId,
      productSupplierNames || null,
      0,
      shippingDate || null,
      nuevo ?? false,
      incluido ?? false,
      agotable ?? false,
      oferta ?? false,
      envio ?? false,
      activo ?? true,
      destacado ?? false,
      importado ?? false,
      devoluciones ?? false,
      productImage || null,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  },

  async findAll() {
    const query = `
      SELECT
        p.*,
        s.supplier_name
      FROM products p
      LEFT JOIN suppliers s
        ON s.id = p.supplier_id
      ORDER BY p.id DESC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  // Solo los datos que muestra el menú (sin stock, código ni proveedor)
  async findMenu() {
    const query = `
      SELECT
        id,
        product_name,
        product_category,
        product_price,
        product_description,
        product_image,
        activo
      FROM products
      WHERE activo = TRUE
      ORDER BY id DESC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  async update(id, productData) {
    const {
      productName,
      productCategory,
      productPrice,
      productDescription,
      productId,
      productSupplierNames,
      shippingDate,
      nuevo,
      incluido,
      agotable,
      oferta,
      envio,
      activo,
      destacado,
      importado,
      devoluciones,
      productImage,
    } = productData;

    // El stock no se edita aquí: lo actualizan las entradas de inventario
    const query = `
      UPDATE products
      SET
        product_name = $1,
        product_category = $2,
        product_price = $3,
        product_description = $4,
        product_code = $5,
        product_supplier_names = $6::text,
        shipping_date = $7,
        nuevo = $8,
        incluido = $9,
        agotable = $10,
        oferta = $11,
        envio = $12,
        activo = $13,
        destacado = $14,
        importado = $15,
        devoluciones = $16,
        product_image = COALESCE($17, product_image),
        supplier_id = (SELECT id FROM suppliers WHERE id::text = $6::text)
      WHERE id = $18
      RETURNING *;
    `;

    const values = [
      productName,
      productCategory,
      Number(productPrice),
      productDescription || null,
      productId,
      productSupplierNames || null,
      shippingDate || null,
      nuevo ?? false,
      incluido ?? false,
      agotable ?? false,
      oferta ?? false,
      envio ?? false,
      activo ?? true,
      destacado ?? false,
      importado ?? false,
      devoluciones ?? false,
      productImage || null,
      id,
    ];

    const result = await pool.query(query, values);

    return result.rows[0] || null;
  },
};