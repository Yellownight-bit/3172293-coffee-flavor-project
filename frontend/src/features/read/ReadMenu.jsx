// Página ReadMenu (menú del restaurante)
// Muestra los productos activos con buscador y filtro por categoría.
// - Colores y tipografía solo con tokens: se ve bien en tema claro y oscuro.
// - Carga: el efecto solo actualiza el estado cuando llega la respuesta
//   (así no se llama setState de forma síncrona dentro del efecto).
// - Accesibilidad: un solo h1, chips con aria-pressed y estados anunciados con role.
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  UtensilsCrossed,
  Coffee,
  ImageOff,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import { Button, SearchField } from "@/shared";
import { API_URL } from "@/features/config";
import { getAllProducts } from "@/features/products/services/productServices";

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

export default function ReadMenu() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pide los productos; solo cambia el estado cuando llega la respuesta
  const fetchProducts = () =>
    getAllProducts()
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
    <div className="min-h-screen bg-background font-sans text-text-primary">

      {/* Encabezado */}
      <header className="border-b border-border-soft bg-panel shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-strong text-on-brand"
            >
              <Coffee className="size-7" />
            </div>

            <div className="min-w-0">
              <p className="text-subtitle font-heading tracking-wide">
                COFFEE FLAVOR
              </p>
              <p className="text-small text-text-muted sm:text-medium">
                Sabores que hacen la diferencia
              </p>
            </div>
          </div>

          <Button
            variant="cancel"
            size="sm"
            onClick={() => navigate("/HomePage")}
            className="shrink-0 gap-2"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Atrás
          </Button>
        </div>
      </header>

      {/* Presentación */}
      <section aria-labelledby="menu-title" className="bg-panel-muted">
        <div className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 sm:py-16">
          <p className="mb-4 inline-flex items-center gap-2 text-medium font-semibold uppercase text-brand-strong">
            <UtensilsCrossed aria-hidden="true" className="size-4" />
            Nuestro menú
          </p>

          <h1 id="menu-title" className="text-main font-heading tracking-tight sm:text-display">
            Descubre nuestros sabores
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-body leading-relaxed text-text-secondary">
            Explora nuestra selección de productos y encuentra
            tu próxima experiencia favorita en Coffee Flavor.
          </p>
        </div>
      </section>

      {/* Contenido */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">

        {/* Buscador y categorías */}
        <div className="mb-9 flex flex-col gap-6">
          <div className="mx-auto w-full max-w-xl">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar un producto..."
              ariaLabel="Buscar en el menú"
              variant="outlined"
              fullWidth
              disabled={loading || Boolean(error)}
            />
          </div>

          {hasProducts && categories.length > 1 && (
            <div
              role="group"
              aria-label="Filtrar por categoría"
              className="flex flex-wrap justify-center gap-2"
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`h-10 rounded-full px-5 text-medium font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                      isActive
                        ? "bg-brand-strong text-on-brand shadow-md"
                        : "border border-border bg-panel text-text-secondary hover:border-brand-strong hover:text-brand-strong"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Estado de carga */}
        {loading && (
          <div role="status" className="flex flex-col items-center justify-center py-24">
            <div
              aria-hidden="true"
              className="size-12 animate-spin rounded-full border-4 border-brand-strong border-t-transparent"
            />
            <p className="mt-5 text-medium font-medium text-text-secondary">
              Cargando nuestro menú...
            </p>
          </div>
        )}

        {/* Estado de error */}
        {!loading && error && (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-2xl border border-border-soft bg-panel px-6 py-16 text-center"
          >
            <h2 className="text-subtitle font-heading">No pudimos cargar el menú</h2>

            <p className="mt-2 text-medium text-text-muted">{error}</p>

            <Button onClick={handleRetry} className="mt-6 gap-2">
              <RefreshCw aria-hidden="true" className="size-4" />
              Intentar nuevamente
            </Button>
          </div>
        )}

        {/* Menú vacío */}
        {!loading && !error && products.length === 0 && (
          <div role="status" className="py-20 text-center">
            <UtensilsCrossed aria-hidden="true" className="mx-auto size-12 text-text-muted" />

            <h2 className="mt-5 text-subtitle font-heading">
              Nuestro menú está en preparación
            </h2>

            <p className="mt-2 text-medium text-text-muted">
              Actualmente no hay productos activos disponibles.
            </p>
          </div>
        )}

        {/* Sin resultados de búsqueda */}
        {hasProducts && filteredProducts.length === 0 && (
          <div role="status" className="py-20 text-center">
            <Search aria-hidden="true" className="mx-auto size-11 text-text-muted" />

            <h2 className="mt-5 text-subtitle font-heading">No encontramos productos</h2>

            <p className="mt-2 text-medium text-text-muted">
              Intenta con otro nombre o selecciona una categoría diferente.
            </p>

            <Button variant="secondary" onClick={handleClearFilters} className="mt-5">
              Limpiar filtros
            </Button>
          </div>
        )}

        {/* Tarjetas de productos */}
        {hasProducts && filteredProducts.length > 0 && (
          <section aria-labelledby="products-title">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 id="products-title" className="text-subtitle font-heading">
                Nuestros productos
              </h2>

              <p aria-live="polite" className="text-medium text-text-muted">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "producto" : "productos"}
              </p>
            </div>

            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => {
                const imageUrl = getImageUrl(product.product_image);

                return (
                  <li key={product.id}>
                    <article className="h-full overflow-hidden rounded-2xl border border-border-soft bg-panel shadow-sm transition-shadow hover:shadow-xl">

                      {/* Imagen (decorativa: el nombre ya está escrito abajo) */}
                      <div className="relative flex h-56 items-center justify-center overflow-hidden bg-panel-muted">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div aria-hidden="true" className="flex flex-col items-center gap-2 text-text-muted">
                            <ImageOff className="size-10" />
                            <span className="text-medium">Imagen no disponible</span>
                          </div>
                        )}

                        {product.product_category && (
                          <span className="absolute left-4 top-4 rounded-full bg-panel/95 px-3 py-1.5 text-small font-semibold text-brand-strong shadow-sm">
                            {product.product_category}
                          </span>
                        )}
                      </div>

                      {/* Información */}
                      <div className="p-5">
                        <h3 className="line-clamp-1 text-body font-heading">
                          {product.product_name}
                        </h3>

                        <p className="mt-2 line-clamp-2 min-h-12 text-medium leading-relaxed text-text-muted">
                          {product.product_description ||
                            "Un producto preparado para disfrutar en Coffee Flavor."}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-soft pt-4">
                          <span className="text-small font-semibold uppercase tracking-wider text-text-muted">
                            Precio
                          </span>

                          <span className="text-subtitle font-heading text-brand-strong">
                            {formatPrice(product.product_price)}
                          </span>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {/* Pie de página */}
      <footer className="mt-10 border-t border-border-soft bg-panel">
        <div className="mx-auto max-w-7xl px-5 py-7 text-center sm:px-8">
          <p className="font-heading tracking-wider">COFFEE FLAVOR</p>

          <p className="mt-2 text-medium text-text-muted">
            Gracias por elegirnos. ¡Esperamos que disfrutes cada sabor!
          </p>
        </div>
      </footer>
    </div>
  );
}