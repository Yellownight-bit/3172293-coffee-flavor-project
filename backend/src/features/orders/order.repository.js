
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import { ORDER_STATUS } from "./orderStatus.js";
import { applyStockChange, parseDishes } from "./orderStock.js";

export const orderRepository = {
  async validateWaiter(waiterId, client) {
    const query = `
      SELECT id
      FROM users
      WHERE id = $1
        AND LOWER(TRIM(rol)) = 'mesero'
        AND is_active = TRUE
      LIMIT 1;
    `;

    const result = await client.query(query, [Number(waiterId)]);

    if (result.rows.length === 0) {
      throw new AppError("El mesero responsable no existe o está inactivo.");
    }

    return result.rows[0].id;
  },

  async create(orderData) {
    const {
      tableNumber,
      waiter,
      dishes,
      observations,
      createdBy,
    } = orderData;

    const client = await pool.connect();

    try {
      if (!Array.isArray(dishes) || dishes.length === 0) {
        throw new AppError("La orden debe contener al menos un producto.");
      }

      await client.query("BEGIN");

      const waiterId = await this.validateWaiter(waiter, client);

      const productIds = [
        ...new Set(dishes.map((dish) => Number(dish.productId))),
      ];

      if (productIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        throw new AppError("Uno o más productos tienen un ID inválido.");
      }

      const productsQuery = `
        SELECT id, product_name, product_price
        FROM products
        WHERE id = ANY($1::int[]);
      `;

      const productsResult = await client.query(
        productsQuery,
        [productIds]
      );

      const productsMap = new Map(
        productsResult.rows.map((product) => [
          product.id,
          product,
        ])
      );

      const orderDishes = dishes.map((dish) => {
        const productId = Number(dish.productId);
        const quantity = Number(dish.quantity);
        const product = productsMap.get(productId);

        if (!product) {
          throw new AppError(
            `No se encontró el producto con ID ${productId}.`,
            404
          );
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new AppError(
            `La cantidad del producto ${product.product_name} no es válida.`
          );
        }

        const unitPriceInCents = Math.round(
          Number(product.product_price) * 100
        );

        const subtotalInCents = unitPriceInCents * quantity;

        return {
          productId,
          productName: product.product_name,
          quantity,
          unitPrice: unitPriceInCents / 100,
          subtotal: subtotalInCents / 100,
        };
      });

      const totalInCents = orderDishes.reduce(
        (total, dish) =>
          total + Math.round(dish.subtotal * 100),
        0
      );

      const total = totalInCents / 100;

      await applyStockChange(client, { nextDishes: orderDishes });

      const query = `
        INSERT INTO orders (
          table_number,
          waiter_id,
          dishes,
          observations,
          status,
          total,
          stock_applied
        )
        VALUES ($1, $2, $3, $4, $5, $6, TRUE)
        RETURNING id, total;
      `;

      const values = [
        Number(tableNumber),
        waiterId,
        JSON.stringify(orderDishes),
        observations || null,
        ORDER_STATUS.OPEN,
        total,
      ];

      const result = await client.query(query, values);

      await this.addStatusHistory(client, {
        orderId: result.rows[0].id,
        fromStatus: null,
        toStatus: ORDER_STATUS.OPEN,
        changedBy: createdBy,
      });

      await client.query("COMMIT");

      return {
        ...result.rows[0],
        dishes: orderDishes,
      };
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
        orders.*,
        users.user_name AS waiter_name
      FROM orders
      INNER JOIN users
        ON users.id = orders.waiter_id
      ORDER BY orders.id ASC;
    `;

    const result = await pool.query(query);

    return result.rows;
  },

  // Productos que se pueden pedir: solo activos, con su stock
  async findOrderProducts() {
    const result = await pool.query(`
      SELECT
        id,
        product_name,
        product_category,
        product_price,
        product_description,
        product_image,
        COALESCE(product_quantity, 0) AS product_quantity,
        activo
      FROM products
      WHERE activo = TRUE
      ORDER BY product_name ASC;
    `);

    return result.rows;
  },

  async findWaiters() {
    const result = await pool.query(`
      SELECT id, user_name
      FROM users
      WHERE LOWER(TRIM(rol)) = 'mesero'
        AND is_active = TRUE
      ORDER BY user_name ASC;
    `);

    return result.rows;
  },

  // Órdenes activas para cocina, con la hora en que entraron a su estado actual
  async findKitchenOrders() {
    const query = `
      SELECT
        orders.id,
        orders.table_number,
        orders.dishes,
        orders.observations,
        orders.status,
        orders.created_at,
        users.user_name AS waiter_name,
        COALESCE(
          (
            SELECT MAX(history.created_at)
            FROM order_status_history history
            WHERE history.order_id = orders.id
              AND history.to_status = orders.status
          ),
          orders.created_at
        ) AS status_since
      FROM orders
      INNER JOIN users
        ON users.id = orders.waiter_id
      WHERE orders.status = ANY($1::text[])
      ORDER BY orders.created_at ASC;
    `;

    const result = await pool.query(query, [[
      ORDER_STATUS.OPEN,
      ORDER_STATUS.PREPARING,
      ORDER_STATUS.READY,
    ]]);

    return result.rows;
  },

  async findById(id) {
    const query = `
      SELECT
        orders.*,
        users.user_name AS waiter_name
      FROM orders
      INNER JOIN users
        ON users.id = orders.waiter_id
      WHERE orders.id = $1
      LIMIT 1;
    `;

    const result = await pool.query(query, [Number(id)]);

    return result.rows[0] || null;
  },

  async addStatusHistory(client, { orderId, fromStatus, toStatus, changedBy, reason }) {
    await client.query(
      `
        INSERT INTO order_status_history (
          order_id,
          from_status,
          to_status,
          changed_by,
          reason
        )
        VALUES ($1, $2, $3, $4, $5);
      `,
      [orderId, fromStatus, toStatus, changedBy || null, reason || null]
    );
  },

  async update(id, orderData) {
    const {
      tableNumber,
      dishes,
      observations,
    } = orderData;

    const client = await pool.connect();

    try {
      if (!Array.isArray(dishes) || dishes.length === 0) {
        throw new AppError("La orden debe contener al menos un producto.");
      }

      await client.query("BEGIN");

      const productIds = [
        ...new Set(dishes.map((dish) => Number(dish.productId))),
      ];

      if (productIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        throw new AppError("Uno o más productos tienen un ID inválido.");
      }

      const productsQuery = `
        SELECT id, product_name, product_price
        FROM products
        WHERE id = ANY($1::int[]);
      `;

      const productsResult = await client.query(
        productsQuery,
        [productIds]
      );

      const productsMap = new Map(
        productsResult.rows.map((product) => [
          product.id,
          product,
        ])
      );

      const orderDishes = dishes.map((dish) => {
        const productId = Number(dish.productId);
        const quantity = Number(dish.quantity);
        const product = productsMap.get(productId);

        if (!product) {
          throw new AppError(
            `No se encontró el producto con ID ${productId}.`,
            404
          );
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new AppError(
            `La cantidad del producto ${product.product_name} no es válida.`
          );
        }

        const unitPriceInCents = Math.round(
          Number(product.product_price) * 100
        );

        const subtotalInCents = unitPriceInCents * quantity;

        return {
          productId,
          productName: product.product_name,
          quantity,
          unitPrice: unitPriceInCents / 100,
          subtotal: subtotalInCents / 100,
        };
      });

      const totalInCents = orderDishes.reduce(
        (total, dish) =>
          total + Math.round(dish.subtotal * 100),
        0
      );

      const total = totalInCents / 100;

      const currentResult = await client.query(
        `
          SELECT dishes, stock_applied
          FROM orders
          WHERE id = $1
            AND status = $2
          FOR UPDATE;
        `,
        [Number(id), ORDER_STATUS.OPEN]
      );

      const current = currentResult.rows[0];

      if (!current) {
        await client.query("ROLLBACK");
        return null;
      }

      // Si la orden ya descontó stock, solo se ajusta la diferencia
      await applyStockChange(client, {
        previousDishes: current.stock_applied ? parseDishes(current.dishes) : [],
        nextDishes: orderDishes,
      });

      // waiter_id y el estado no se actualizan aquí: solo se editan órdenes abiertas
      const query = `
        UPDATE orders
        SET
          table_number = $1,
          dishes = $2,
          observations = $3,
          total = $4,
          stock_applied = TRUE
        WHERE id = $5
          AND status = $6
        RETURNING *;
      `;

      const values = [
        Number(tableNumber),
        JSON.stringify(orderDishes),
        observations || null,
        total,
        Number(id),
        ORDER_STATUS.OPEN,
      ];

      const result = await client.query(query, values);

      if (result.rows.length === 0) {
        await client.query("ROLLBACK");
        return null;
      }

      await client.query("COMMIT");

      return {
        ...result.rows[0],
        dishes: orderDishes,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  // Registra el cobro: solo una orden entregada pasa a pagada
  async registerPayment({
    id,
    paymentMethod,
    amountReceived,
    changeGiven,
    paymentProvider,
    paymentReference,
    cashierId,
  }) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const result = await client.query(
        `
          UPDATE orders
          SET
            status = $2::text,
            payment_method = $3,
            amount_received = $4,
            change_given = $5,
            paid_at = NOW(),
            cashier_id = $6,
            payment_provider = $8,
            payment_reference = $9
          WHERE id = $1
            AND status = $7::text
          RETURNING *;
        `,
        [
          Number(id),
          ORDER_STATUS.PAID,
          paymentMethod,
          amountReceived,
          changeGiven,
          cashierId,
          ORDER_STATUS.DELIVERED,
          paymentProvider,
          paymentReference,
        ]
      );

      if (result.rows.length === 0) {
        throw new AppError(
          "La orden cambió de estado mientras la revisabas. Recarga e intenta de nuevo.",
          409
        );
      }

      await this.addStatusHistory(client, {
        orderId: Number(id),
        fromStatus: ORDER_STATUS.DELIVERED,
        toStatus: ORDER_STATUS.PAID,
        changedBy: cashierId,
      });

      await client.query("COMMIT");

      return result.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  // Cambia el estado solo si la orden sigue en el estado esperado y guarda el historial
  async updateStatus({ id, fromStatus, toStatus, changedBy, reason }) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const result = await client.query(
        `
          UPDATE orders
          SET
            status = $1::text,
            cancel_reason = CASE WHEN $1::text = $5::text THEN $4::text ELSE cancel_reason END
          WHERE id = $2
            AND status = $3::text
          RETURNING *;
        `,
        [toStatus, Number(id), fromStatus, reason || null, ORDER_STATUS.CANCELLED]
      );

      if (result.rows.length === 0) {
        throw new AppError(
          "La orden cambió de estado mientras la revisabas. Recarga e intenta de nuevo.",
          409
        );
      }

      const updatedOrder = result.rows[0];

      // Al cancelar se devuelve el stock que la orden había descontado
      if (toStatus === ORDER_STATUS.CANCELLED && updatedOrder.stock_applied) {
        await applyStockChange(client, {
          previousDishes: parseDishes(updatedOrder.dishes),
          nextDishes: [],
        });

        await client.query(
          "UPDATE orders SET stock_applied = FALSE WHERE id = $1;",
          [Number(id)]
        );
      }

      await this.addStatusHistory(client, {
        orderId: Number(id),
        fromStatus,
        toStatus,
        changedBy,
        reason,
      });

      await client.query("COMMIT");

      return result.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};
