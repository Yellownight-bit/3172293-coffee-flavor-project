// Página ReadMenu (menú del restaurante)
// Muestra los productos activos con buscador, filtro por categoría y tamaño de las tarjetas.
// - Va dentro del panel: la barra superior ya trae la marca, por eso no tiene encabezado ni pie propios.
// - Colores y tipografía solo con tokens: se ve bien en tema claro y oscuro.
// - Carga: el efecto solo actualiza el estado cuando llega la respuesta
//   (así no se llama setState de forma síncrona dentro del efecto).
// - Accesibilidad: un solo h1, chips con aria-pressed y estados anunciados con role.
import { useEffect, useMemo, useState } from "react";
import {
  Coffee,
  ImageOff,
  RefreshCw,
  RotateCcw,
  SearchX,
  UtensilsCrossed,
} from "lucide-react";

import { PageMessage, SearchField, ViewModeToggle } from "@/shared";
import { API_URL } from "@/features/config";
import { getMenuProducts } from "@/features/products/services/productServices";

const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

const priceFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const formatPrice = (price) => priceFormatter.format(Number(price) || 0);

const getImageUrl = (image) => {
  if (!image) return null;

  if (image.startsWith("http") || image.startsWith("data:image")) {
    return image;
  }

  return `${imageBaseUrl}${image.startsWith("/") ? "" : "/"}${image}`;
};

const isProductActive = (product) => {
  if (product.activo === undefined || product.activo === null) {
    return true;
  }

  return (
    product.activo === true ||
    product.activo === 1 ||
    product.activo === "1" ||
    product.activo === "true"
  );
};

// La API puede responder con un arreglo o con { products: [...] }
const toActiveProducts = (data) => {
  const productList = Array.isArray(data) ? data : data.products || [];
  return productList.filter(isProductActive);
};

// Foco visible con el anillo del sistema
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ------------------------------------------------------------------ */
/* Tamaños de las tarjetas                                             */
/* ------------------------------------------------------------------ */

const VIEW_MODE_STORAGE_KEY = "menuViewMode";

const VIEW_STYLES = {
  list: {
    grid: "grid grid-cols-1 gap-3 lg:grid-cols-2",
    card: "flex flex-row items-center gap-4 p-3",
    image: "size-20 shrink-0 rounded-xl",
    content: "flex min-w-0 flex-1 flex-col gap-1",
    name: "truncate text-body font-heading",
    price: "text-body font-heading",
    descriptionClamp: "line-clamp-1",
  },
  small: {
    grid: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
    card: "flex flex-col",
    image: "h-28 w-full",
    content: "flex flex-1 flex-col gap-1 p-3",
    name: "truncate text-medium font-heading",
    price: "text-medium font-heading",
    descriptionClamp: "",
  },
  medium: {
    grid: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    card: "flex flex-col",
    image: "h-48 w-full",
    content: "flex flex-1 flex-col gap-2 p-4",
    name: "line-clamp-1 text-body font-heading",
    price: "text-subtitle font-heading",
    descriptionClamp: "line-clamp-2",
  },
  large: {
    grid: "grid grid-cols-1 gap-6 md:grid-cols-2",
    card: "flex flex-col",
    image: "h-64 w-full",
    content: "flex flex-1 flex-col gap-3 p-5",
    name: "text-subtitle font-heading",
    price: "text-title font-heading",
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

/* ------------------------------------------------------------------ */
/* Tarjeta de producto                                                 */
/* ------------------------------------------------------------------ */

function MenuCard({ product, mode }) {
  const [imageError, setImageError] = useState(false);

  const styles = VIEW_STYLES[mode];
  const imageUrl = getImageUrl(product.product_image);

  return (
    <article
      className={`h-full overflow-hidden rounded-2xl border border-border-soft bg-panel shadow-sm transition-shadow hover:shadow-md ${styles.card}`}
    >
      {/* Imagen (decorativa: el nombre ya está escrito abajo) */}
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          onError={() => setImageError(true)}
          className={`object-cover ${styles.image}`}
        />
      ) : (
        <div
          aria-hidden="true"
          className={`flex items-center justify-center bg-brand-subtle text-text-muted ${styles.image}`}
        >
          <ImageOff className="size-8" />
        </div>
      )}

      <div className={styles.content}>
        {product.product_category && (
          <p className="truncate text-small font-semibold uppercase text-text-secondary">
            {product.product_category}
          </p>
        )}

        <h3 className={`text-text-primary ${styles.name}`} title={product.product_name}>
          {product.product_name}
        </h3>

        {styles.descriptionClamp && product.product_description && (
          <p className={`text-medium leading-relaxed text-text-secondary ${styles.descriptionClamp}`}>
            {product.product_description}
          </p>
        )}

        <p className={`mt-auto pt-1 text-brand-strong ${styles.price}`}>
          {formatPrice(product.product_price)}
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export default function ReadMenu() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [viewMode, setViewMode] = useState(getInitialViewMode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pide los productos; solo cambia el estado cuando llega la respuesta
  const fetchProducts = () =>
    getMenuProducts()
      .then((data) => setProducts(toActiveProducts(data)))
      .catch((error) =>
        setError(error.message || "No fue posible cargar el menú.")
      )
      .finally(() => setLoading(false));

  // Carga inicial (loading ya empieza en true)
  useEffect(() => {
    fetchProducts();
  }, []);

  // Botón "Intentar nuevamente"
  const handleRetry = () => {
    setLoading(true);
    setError("");
    fetchProducts();
  };

  const handleClearFilters = () => {
    setSearch("");
    setSelectedCategory("Todos");
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);

    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Si no se puede guardar, la vista solo cambia en esta sesión
    }
  };

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products.map((product) => product.product_category).filter(Boolean)
      ),
    ];

    return [
      "Todos",
      ...uniqueCategories.sort((a, b) => a.localeCompare(b, "es")),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todos" ||
        product.product_category === selectedCategory;

      const matchesSearch =
        !searchText ||
        product.product_name?.toLowerCase().includes(searchText) ||
        product.product_description?.toLowerCase().includes(searchText) ||
        product.product_category?.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const hasProducts = !loading && !error && products.length > 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 pb-28 text-text-primary sm:p-6 sm:pb-28">

      {/* Presentación */}
      <section
        aria-labelledby="menu-title"
        className="flex items-center gap-6 overflow-hidden rounded-2xl border border-border-soft bg-brand-subtle px-6 py-8 sm:px-10 sm:py-10"
      >
        <div className="min-w-0 flex-1">
          <span aria-hidden="true" className="mb-4 block h-1.5 w-12 rounded-full bg-brand" />

          <h1 id="menu-title" className="text-title font-heading tracking-tight sm:text-display">
            Descubre nuestros sabores
          </h1>

          <p className="mt-2 max-w-2xl text-body leading-relaxed text-text-secondary">
            Explora nuestro menú y encuentra tu bebida favorita.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="hidden size-28 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-strong sm:flex lg:size-36"
        >
          <Coffee className="size-14 lg:size-18" />
        </div>
      </section>

      {/* Estado de carga */}
      {loading && <PageMessage loading title="Cargando nuestro menú..." />}

      {/* Estado de error */}
      {!loading && error && (
        <PageMessage
          icon={UtensilsCrossed}
          title="No pudimos cargar el menú"
          description={error}
          actionLabel="Intentar nuevamente"
          actionIcon={RefreshCw}
          onAction={handleRetry}
        />
      )}

      {/* Menú vacío */}
      {!loading && !error && products.length === 0 && (
        <PageMessage
          icon={UtensilsCrossed}
          title="Nuestro menú está en preparación"
          description="Actualmente no hay productos activos disponibles."
        />
      )}

      {hasProducts && (
        <section aria-labelledby="categories-title" className="space-y-6">

          {/* Categorías, buscador y tamaño de las tarjetas */}
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <h2 id="categories-title" className="shrink-0 text-subtitle font-heading">
                Categorías
              </h2>

              <div
                role="group"
                aria-label="Filtrar por categoría"
                className="flex min-w-0 gap-2 overflow-x-auto py-1"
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
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="w-full sm:w-72">
                <SearchField
                  value={search}
                  onChange={setSearch}
                  placeholder="Buscar en el menú..."
                  ariaLabel="Buscar en el menú"
                  variant="outlined"
                  fullWidth
                />
              </div>

              <ViewModeToggle value={viewMode} onChange={handleViewModeChange} />
            </div>
          </div>

          <p aria-live="polite" className="text-medium text-text-secondary">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "producto" : "productos"}
          </p>

          {/* Tarjetas de productos */}
          {filteredProducts.length > 0 ? (
            <ul className={VIEW_STYLES[viewMode].grid}>
              {filteredProducts.map((product) => (
                <li key={product.id}>
                  <MenuCard product={product} mode={viewMode} />
                </li>
              ))}
            </ul>
          ) : (
            <PageMessage
              icon={SearchX}
              title="No encontramos productos"
              description="Intenta con otro nombre o selecciona una categoría diferente."
              actionLabel="Limpiar filtros"
              actionIcon={RotateCcw}
              onAction={handleClearFilters}
            />
          )}
        </section>
      )}
    </div>
  );
}
