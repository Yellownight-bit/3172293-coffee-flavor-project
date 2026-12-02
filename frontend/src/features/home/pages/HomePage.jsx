// Página HomePage (inicio)
// Portada con imagen, presentación del restaurante e invitación al menú.
// - Colores solo con tokens. Sobre la foto se usa la capa `overlay` con texto
//   `on-brand` (siempre claro) y el acento amarillo, iguales en ambos temas.
// - Sin saltos al pasar el mouse; el desplazamiento suave respeta "reducir movimiento".
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  UtensilsCrossed,
  Sparkles,
  Heart,
  Clock,
} from "lucide-react";

import { Navbar, Button } from "@/shared";
import restaurant from "@/assets/images/restaurant.jpg";

const MENU_PATH = "/dashboard/readMenu";

// Tarjetas de la sección "Nuestra esencia"
const FEATURES = [
  {
    icon: UtensilsCrossed,
    title: "Variedad de sabores",
    text: "Explora nuestros productos y encuentra opciones para cada momento y gusto.",
  },
  {
    icon: Heart,
    title: "Calidad y dedicación",
    text: "Cada producto representa nuestro compromiso con una experiencia agradable.",
  },
  {
    icon: Clock,
    title: "Momentos especiales",
    text: "Un espacio para compartir, disfrutar y convertir cada visita en un buen recuerdo.",
  },
];

// Foco visible sobre fondos oscuros (foto y franja de marca)
const FOCUS_ON_DARK =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-overlay";

export default function HomePage() {
  const navigate = useNavigate();

  // Ir a la sección "Nuestra esencia" (sin animación si el usuario la desactivó)
  const scrollToAbout = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document.getElementById("about")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Portada principal */}
        <section
          aria-labelledby="hero-title"
          className="relative flex min-h-160 items-center overflow-hidden bg-cover bg-center lg:min-h-190"
          style={{ backgroundImage: `url(${restaurant})` }}
        >
          {/* Capas oscuras para que el texto se lea sobre la foto */}
          <div aria-hidden="true" className="absolute inset-0 bg-overlay/65" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-overlay/80 via-overlay/50 to-transparent"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-16">
            <div className="max-w-3xl">
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-on-brand/30 bg-on-brand/10 px-4 py-2 backdrop-blur-sm">
                <Sparkles aria-hidden="true" className="size-4 text-accent" />
                <span className="text-medium font-semibold uppercase tracking-widest text-on-brand">
                  Bienvenido a Coffee Flavor
                </span>
              </p>

              <h1
                id="hero-title"
                className="text-main font-heading leading-tight tracking-tight text-on-brand sm:text-display"
              >
                Un buen momento
                <span className="block text-accent">
                  comienza con un gran sabor.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-body leading-relaxed text-on-brand/85">
                Descubre una experiencia gastronómica pensada para
                disfrutar, compartir y crear momentos especiales.
                En Coffee Flavor cada detalle cuenta.
              </p>

              {/* Botones */}
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={() => navigate(MENU_PATH)}
                  className="shadow-xl"
                >
                  Explorar nuestro menú
                  <ArrowRight aria-hidden="true" className="size-5" />
                </Button>

                <button
                  type="button"
                  onClick={scrollToAbout}
                  className={`inline-flex h-12 items-center justify-center rounded-full border border-on-brand/60 px-8 text-medium font-button text-on-brand backdrop-blur-sm transition-colors hover:bg-on-brand/15 ${FOCUS_ON_DARK}`}
                >
                  Conócenos
                </button>
              </div>

              {/* Indicador decorativo */}
              <div aria-hidden="true" className="mt-14 flex items-center gap-3">
                <span className="h-0.5 w-12 bg-accent" />
                <span className="text-small uppercase tracking-[0.2em] text-on-brand/75 sm:text-medium">
                  Calidad · Sabor · Experiencia
                </span>
              </div>
            </div>
          </div>

          {/* Elemento decorativo */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-0 hidden size-72 items-center justify-center rounded-tl-full bg-on-brand/5 backdrop-blur-sm lg:flex"
          >
            <Coffee className="size-28 text-on-brand/20" />
          </div>
        </section>

        {/* Sección de presentación */}
        <section
          id="about"
          aria-labelledby="about-title"
          className="bg-panel px-6 py-20 sm:px-10 lg:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-medium font-semibold uppercase tracking-[0.2em] text-brand-strong">
                Nuestra esencia
              </p>

              <h2 id="about-title" className="mt-4 text-title font-heading text-text-primary">
                Más que un restaurante, una experiencia para disfrutar.
              </h2>

              <p className="mt-5 text-body leading-relaxed text-text-secondary">
                En Coffee Flavor creemos que los mejores momentos
                se disfrutan alrededor de una buena mesa. Por eso
                queremos ofrecerte una experiencia donde el sabor,
                la atención y la calidad se encuentran.
              </p>
            </div>

            {/* Características */}
            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-border-soft bg-panel-muted p-8 transition-shadow hover:shadow-lg"
                >
                  <div
                    aria-hidden="true"
                    className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong"
                  >
                    <Icon className="size-7" />
                  </div>

                  <h3 className="mt-6 text-subtitle font-heading text-text-primary">
                    {title}
                  </h3>

                  <p className="mt-3 text-body leading-relaxed text-text-secondary">
                    {text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Invitación final */}
        <section
          aria-labelledby="cta-title"
          className="bg-brand-strong px-6 py-16 sm:px-10"
        >
          <div className="mx-auto max-w-5xl text-center">
            <Coffee aria-hidden="true" className="mx-auto mb-5 size-10 text-on-brand" />

            <h2 id="cta-title" className="text-title font-heading text-on-brand">
              ¿Listo para descubrir nuestros sabores?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-body leading-relaxed text-on-brand/85">
              Explora nuestro menú y conoce todo lo que Coffee Flavor
              tiene preparado para ti.
            </p>

            <button
              type="button"
              onClick={() => navigate(MENU_PATH)}
              className={`mt-8 inline-flex h-12 items-center gap-4 rounded-full bg-on-brand px-8 text-medium font-button text-brand-strong shadow-lg transition-colors hover:bg-on-brand/90 ${FOCUS_ON_DARK}`}
            >
              Ver menú
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </section>
      </main>

      {/* Pie de página */}
      <footer className="border-t border-border-soft bg-panel px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <Coffee aria-hidden="true" className="size-5 text-brand-strong" />
            <span className="font-heading tracking-wider text-text-primary">
              COFFEE FLAVOR
            </span>
          </div>

          <p className="text-center text-medium text-text-muted">
            © {new Date().getFullYear()} Coffee Flavor. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}