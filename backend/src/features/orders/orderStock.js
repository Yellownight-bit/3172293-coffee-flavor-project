import { AppError } from "../../utils/AppError.js";

export const parseDishes = (dishes) => {
  if (Array.isArray(dishes)) return dishes;

  try {
    const parsed = JSON.parse(dishes || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Cantidad total pedida de cada producto
const quantitiesByProduct = (dishes) =>
  parseDishes(dishes).reduce((totals, dish) => {
    const productId = Number(dish.productId);
    totals[productId] = (totals[productId] || 0) + Number(dish.quantity || 0);
    return totals;
  }, {});

// Ajusta el stock según la diferencia entre los platos anteriores y los nuevos.
// Bloquea las filas de los productos para que dos órdenes no vendan la misma unidad.
export async function applyStockChange(client, { previousDishes = [], nextDishes = [] }) {
  const before = quantitiesByProduct(previousDishes);
  const after = quantitiesByProduct(nextDishes);

  const productIds = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .map(Number)
    .filter((id) => (after[id] || 0) - (before[id] || 0) !== 0);

  if (productIds.length === 0) return;

  const { rows } = await client.query(
    `
      SELECT id, product_name, COALESCE(product_quantity, 0) AS product_quantity, activo
      FROM products
      WHERE id = ANY($1::int[])
      ORDER BY id
      FOR UPDATE;
    `,
    [productIds]
  );

  const products = new Map(rows.map((product) => [product.id, product]));

  for (const productId of productIds) {
    const product = products.get(productId);
    const delta = (after[productId] || 0) - (before[productId] || 0);

    if (!product) {
      throw new AppError(`No se encontró el producto con ID ${productId}.`, 404);
    }

    if (delta > 0) {
      if (product.activo === false) {
        throw new AppError(`${product.product_name} no está disponible.`);
      }

      if (Number(product.product_quantity) < delta) {
        const available = Number(product.product_quantity) + (before[productId] || 0);

        throw new AppError(
          `Solo hay ${available} ${available === 1 ? "unidad disponible" : "unidades disponibles"} de ${product.product_name}.`,
          409
        );
      }
    }

    await client.query(
      `
        UPDATE products
        SET product_quantity = COALESCE(product_quantity, 0) - $2
        WHERE id = $1;
      `,
      [productId, delta]
    );
  }
}
