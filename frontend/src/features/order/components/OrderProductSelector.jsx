// Componente OrderProductSelector (módulo Órdenes)

import { useState } from "react";
import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { Input } from "@/shared";
import { API_URL } from "@/features/config";

const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  const imagePath = Array.isArray(image) ? image[0] : image;

  if (!imagePath || typeof imagePath !== "string") {
    return null;
  }

  if (
    imagePath.startsWith("http") ||
    imagePath.startsWith("data:image")
  ) {
    return imagePath;
  }

  return `${imageBaseUrl}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const priceFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const formatPrice = (price) => priceFormatter.format(Number(price) || 0);

// Área táctil de 48 px para botones pequeños
const TOUCH_32 = "relative before:absolute before:-inset-2 before:content-['']"; // 32 + 8 + 8
const TOUCH_40 = "relative before:absolute before:-inset-1 before:content-['']"; // 40 + 4 + 4

// Foco visible con el anillo del sistema
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ------------------------------------------------------------------ */
/* Modos de vista                                                      */
/* ------------------------------------------------------------------ */

const VIEW_MODE_STORAGE_KEY = "orderProductViewMode";

const VIEW_MODES = [
  { id: "list", label: "Lista" },
  { id: "small", label: "Pequeños" },
  { id: "medium", label: "Medianos" },
  { id: "large", label: "Grandes" },
];

const VIEW_STYLES = {
  list: {
    grid: "grid grid-cols-1 gap-2 @3xl:grid-cols-2",
    card: "flex flex-row items-center gap-3 p-2",
    image: "size-16 shrink-0 rounded-xl",
    content: "min-w-0 flex-1",
    name: "truncate text-medium font-heading text-text-primary",
    price: "text-medium font-semibold text-text-secondary",
    button: "h-10 shrink-0 px-4",
    stepper: "shrink-0 gap-3 p-1",
    showCategory: true,
    descriptionClamp: "",
  },
  small: {
    grid: "grid grid-cols-2 gap-3 @md:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-6",
    card: "flex flex-col",
    image: "h-20 w-full",
    content: "flex flex-1 flex-col gap-1 p-2",
    name: "truncate text-medium font-heading text-text-primary",
    price: "text-small font-semibold text-text-secondary",
    button: "mt-auto h-10 w-full",
    stepper: "mt-auto w-full p-1",
    showCategory: false,
    descriptionClamp: "",
  },
  medium: {
    grid: "grid grid-cols-1 gap-4 @md:grid-cols-2 @3xl:grid-cols-3",
    card: "flex flex-col",
    image: "h-36 w-full",
    content: "flex flex-1 flex-col gap-2 p-4",
    name: "text-body font-heading text-text-primary",
    price: "text-medium font-semibold text-text-secondary",
    button: "mt-auto h-10 w-full",
    stepper: "mt-auto w-full p-1",
    showCategory: true,
    descriptionClamp: "line-clamp-2",
  },
  large: {
    grid: "grid grid-cols-1 gap-5 @xl:grid-cols-2",
    card: "flex flex-col",
    image: "h-56 w-full",
    content: "flex flex-1 flex-col gap-3 p-5",
    name: "text-subtitle font-heading text-text-primary",
    price: "text-body font-semibold text-text-secondary",
    button: "mt-auto h-12 w-full",
    stepper: "mt-auto w-full p-2",
    showCategory: true,
    descriptionClamp: "line-clamp-3",
  },
};

const getInitialViewMode = () => {
  try {
    const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return VIEW_STYLES[saved] ? saved : "medium";
  } catch {
    // localStorage no disponible: se usa la vista por defecto
    return "medium";
  }
};

// Íconos simples dibujados en SVG (sin dependencias)
function ViewIcon({ type }) {
  const columns = { small: 3, medium: 2, large: 1 }[type];

  if (!columns) {
    return (
      <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
        <rect x="2" y="3" width="16" height="3" rx="1" />
        <rect x="2" y="8.5" width="16" height="3" rx="1" />
        <rect x="2" y="14" width="16" height="3" rx="1" />
      </svg>
    );
  }

  const gap = 2;
  const size = (16 - gap * (columns - 1)) / columns;
  const cells = [];

  for (let row = 0; row < columns; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={2 + col * (size + gap)}
          y={2 + row * (size + gap)}
          width={size}
          height={size}
          rx="1"
        />
      );
    }
  }

  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
      {cells}
    </svg>
  );
}

// Recuadro cuando el producto no tiene foto (decorativo)
function NoImage({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-brand-subtle text-small text-text-secondary ${className}`}
    >
      Sin imagen
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tarjeta de producto                                                 */
/* ------------------------------------------------------------------ */

function ProductCard({
  product,
  quantity,
  mode,
  onAdd,
  onQuantityChange,
  onRemove,
  available,
}) {
  const styles = VIEW_STYLES[mode];
  const imageUrl = getImageUrl(product.product_image);
  const isList = mode === "list";

  // available: unidades que todavía se pueden pedir de este producto
  const hasStockLimit = typeof available === "number";
  const limitReached = hasStockLimit && quantity >= available;
  const soldOut = hasStockLimit && available <= 0 && quantity === 0;

  // Al bajar de 1 a 0 se quita el producto de la orden y vuelve "Agregar"
  const handleDecrease = () => {
    if (quantity > 1) {
      onQuantityChange(product.id, quantity - 1);
    } else {
      onRemove(product.id);
    }
  };

  const stepButton = `${TOUCH_32} ${FOCUS} flex size-8 items-center justify-center rounded-full bg-on-brand text-brand-strong transition-colors hover:bg-on-brand/90`;

  const addButton =
    quantity > 0 ? (
      <div
        role="group"
        aria-label={`Cantidad de ${product.product_name}`}
        className={`flex items-center justify-between rounded-full bg-brand-strong text-on-brand ${styles.stepper}`}
      >
        <button
          type="button"
          onClick={handleDecrease}
          aria-label={`Quitar una unidad de ${product.product_name}`}
          className={stepButton}
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>

        <span aria-live="polite" className="min-w-6 text-center text-medium font-heading">
          {quantity}
        </span>

        <button
          type="button"
          onClick={() => onAdd(product.id)}
          disabled={limitReached}
          aria-label={
            limitReached
              ? `No hay más unidades de ${product.product_name}`
              : `Agregar una unidad de ${product.product_name}`
          }
          className={`${stepButton} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
    ) : (
      <button
        type="button"
        onClick={() => onAdd(product.id)}
        disabled={soldOut}
        aria-label={
          soldOut
            ? `${product.product_name} agotado`
            : `Agregar ${product.product_name} a la orden`
        }
        className={`${FOCUS} inline-flex items-center justify-center gap-4 rounded-full bg-brand-strong text-medium font-button text-on-brand transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:bg-panel-muted disabled:text-text-muted ${styles.button}`}
      >
        {soldOut ? (
          "Agotado"
        ) : (
          <>
            <Plus aria-hidden="true" className="size-4" />
            Agregar
          </>
        )}
      </button>
    );

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-sm ${styles.card}`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          className={`object-cover ${styles.image}`}
        />
      ) : (
        <NoImage className={styles.image} />
      )}

      <div className={styles.content}>
        {styles.showCategory && (
          <p className="truncate text-small font-semibold uppercase text-brand-strong">
            {product.product_category || "Sin categoría"}
          </p>
        )}

        <h4 className={styles.name} title={product.product_name}>
          {product.product_name}
        </h4>

        <p className={styles.price}>{formatPrice(product.product_price)}</p>

        {hasStockLimit && (
          <p
            className={`text-small font-semibold ${
              available <= 0 ? "text-error" : "text-text-secondary"
            }`}
          >
            {available <= 0 ? "Agotado" : `Quedan ${available}`}
          </p>
        )}

        {styles.descriptionClamp && product.product_description && (
          <p className={`text-medium text-text-secondary ${styles.descriptionClamp}`}>
            {product.product_description}
          </p>
        )}

        {!isList && addButton}
      </div>

      {isList && addButton}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Componente principal                                                */
/* ------------------------------------------------------------------ */

export default function OrderProductSelector({
  products = [],
  dishes = [],
  onAddProduct,
  onQuantityChange,
  onRemoveProduct,
  getAvailableStock,
}) {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState(getInitialViewMode);

  const handleViewModeChange = (mode) => {
    setViewMode(mode);

    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Si no se puede guardar, la vista solo cambia en esta sesión
    }
  };

  const categories = [
    "Todos",
    ...new Set(
      products
        .map((product) => product.product_category)
        .filter(Boolean)
    ),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Todos" ||
      product.product_category === selectedCategory;

    const matchesSearch = product.product_name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const getQuantity = (productId) => {
    const dish = dishes.find(
      (item) => String(item.productId) === String(productId)
    );

    return dish ? Number(dish.quantity) : 0;
  };

  const selectedProducts = dishes
    .map((dish) => ({
      ...dish,
      product: products.find(
        (product) => String(product.id) === String(dish.productId)
      ),
    }))
    .filter((dish) => dish.product);

  return (
    <div className="@container space-y-6">
      <section aria-labelledby="product-catalog-title">
        <h3
          id="product-catalog-title"
          className="mb-4 text-medium font-heading uppercase text-text-secondary"
        >
          Seleccionar productos
        </h3>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            name="productSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            aria-label="Buscar producto"
            leadingIcon={Search}
            autoComplete="off"
            className="flex-1"
          />

          <div
            role="group"
            aria-label="Tamaño de los productos"
            className="flex shrink-0 gap-1 rounded-full border border-border-soft bg-surface p-1"
          >
            {VIEW_MODES.map((mode) => {
              const isActive = viewMode === mode.id;

              return (
                <button
                  key={mode.id}
                  type="button"
                  title={mode.label}
                  aria-label={mode.label}
                  aria-pressed={isActive}
                  onClick={() => handleViewModeChange(mode.id)}
                  className={`${TOUCH_40} ${FOCUS} flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-small font-semibold transition-colors ${
                    isActive
                      ? "bg-brand-strong text-on-brand"
                      : "text-text-secondary hover:bg-brand-subtle"
                  }`}
                >
                  <ViewIcon type={mode.id} />
                  <span aria-hidden="true" className="hidden md:inline">
                    {mode.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Categorías (chips de filtro) */}
        <div
          role="group"
          aria-label="Filtrar por categoría"
          className="flex gap-2 overflow-x-auto py-2"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`${FOCUS} h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-medium font-semibold transition-colors ${
                  isActive
                    ? "bg-brand-strong text-on-brand"
                    : "border border-border bg-surface text-text-secondary hover:bg-brand-subtle"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredProducts.length > 0 ? (
          <div className={`mt-3 ${VIEW_STYLES[viewMode].grid}`}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={getQuantity(product.id)}
                mode={viewMode}
                onAdd={onAddProduct}
                onQuantityChange={onQuantityChange}
                onRemove={onRemoveProduct}
                available={getAvailableStock?.(product.id)}
              />
            ))}
          </div>
        ) : (
          <p role="status" className="py-4 text-center text-medium text-text-secondary">
            No se encontraron productos.
          </p>
        )}
      </section>

      <section
        aria-labelledby="order-products-title"
        className="border-t border-border-soft pt-5"
      >
        <h3
          id="order-products-title"
          className="mb-4 text-medium font-heading uppercase text-text-secondary"
        >
          Productos de la orden ({selectedProducts.length})
        </h3>

        {selectedProducts.length > 0 ? (
          <ul className="space-y-3">
            {selectedProducts.map(({ product, productId, quantity }) => {
              const imageUrl = getImageUrl(product.product_image);

              return (
                <li
                  key={productId}
                  className="flex flex-col gap-3 rounded-xl border border-border-soft bg-surface p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt=""
                        className="size-14 rounded-lg object-cover"
                      />
                    ) : (
                      <NoImage className="size-14 rounded-lg" />
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-medium font-semibold text-text-primary">
                        {product.product_name}
                      </p>
                      <p className="text-medium text-text-secondary">
                        {formatPrice(product.product_price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="rounded-full bg-brand-subtle px-3 py-1 text-medium font-heading text-text-primary">
                      <span className="sr-only">Cantidad: </span>x{quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveProduct(productId)}
                      aria-label={`Quitar ${product.product_name} de la orden`}
                      title="Quitar de la orden"
                      className={`${TOUCH_40} ${FOCUS} flex size-10 items-center justify-center rounded-full bg-error-soft text-error transition-colors hover:bg-error-soft-hover`}
                    >
                      <Trash2 aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-3 text-center text-medium text-text-secondary">
            Todavía no has agregado productos a la orden.
          </p>
        )}
      </section>
    </div>
  );
}