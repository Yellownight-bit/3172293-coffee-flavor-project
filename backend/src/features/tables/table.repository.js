import { pool } from "../../config/db.js";

// Estados en los que la mesa sigue ocupada
const FINISHED_STATUSES = ["Pagada", "Cancelada"];

export const tableRepository = {
  async create({ tableNumber, capacity }) {
    const query = `
      INSERT INTO restaurant_tables (table_number, capacity)
      VALUES ($1, $2)
      RETURNING id, table_number, capacity, is_active, created_at;
    `;

    const result = await pool.query(query, [tableNumber, capacity]);

    return result.rows[0];
  },

  async findAll() {
    const query = `
      SELECT id, table_number, capacity, is_active, created_at
      FROM restaurant_tables
      ORDER BY table_number ASC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  async findActive() {
    const query = `
      SELECT id, table_number, capacity
      FROM restaurant_tables
      WHERE is_active = TRUE
      ORDER BY table_number ASC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  async findById(id) {
    const query = `
      SELECT id, table_number, capacity, is_active
      FROM restaurant_tables
      WHERE id = $1;
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
  },

  async findByNumber(tableNumber) {
    const query = `
      SELECT id, table_number, capacity, is_active
      FROM restaurant_tables
      WHERE table_number = $1;
    `;

    const result = await pool.query(query, [tableNumber]);

    return result.rows[0];
  },

  // ¿La mesa tiene una orden que todavía no se paga ni se cancela?
  async hasActiveOrder(tableNumber) {
    const query = `
      SELECT 1
      FROM orders
      WHERE table_number = $1
      AND status <> ALL($2::text[])
      LIMIT 1;
    `;

    const result = await pool.query(query, [tableNumber, FINISHED_STATUSES]);

    return result.rowCount > 0;
  },

  async update(id, { tableNumber, capacity }) {
    const query = `
      UPDATE restaurant_tables
      SET table_number = $1,
          capacity = $2
      WHERE id = $3
      RETURNING id, table_number, capacity, is_active, created_at;
    `;

    const result = await pool.query(query, [tableNumber, capacity, id]);

    return result.rows[0];
  },

  async updateStatus(id, isActive) {
    const query = `
      UPDATE restaurant_tables
      SET is_active = $1
      WHERE id = $2
      RETURNING id, table_number, capacity, is_active, created_at;
    `;

    const result = await pool.query(query, [isActive, id]);

    return result.rows[0];
  },
};
