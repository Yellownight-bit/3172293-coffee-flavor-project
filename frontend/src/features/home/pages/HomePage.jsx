// Página HomePage (inicio)
// Portada con ilustración propia, presentación del restaurante e invitación al menú.
// - Colores solo con tokens: la portada usa un degradado suave de marca y la ilustración
//   toma sus colores del tema, así se adapta sola al modo claro y oscuro.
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

// Ilustración de la portada: taza de café dibujada con formas simples (sin fotos ni recursos externos)
function HeroIllustration() {
  return (
    <div aria-hidden="true" className="mx-auto hidden w-full max-w-md md:block">
      <svg viewBox="0 0 400 400" className="h-auto w-full">
        <circle cx="200" cy="210" r="170" className="fill-brand-soft" />

        <g fill="none" strokeLinecap="round" strokeWidth="8" className="stroke-text-muted">
          <path d="M165 140 C150 120 180 105 165 80" />
          <path d="M200 135 C185 112 215 97 200 66" />
          <path d="M235 140 C220 120 250 105 235 80" />
        </g>

        <ellipse cx="200" cy="318" rx="135" ry="22" strokeWidth="3" className="fill-panel stroke-border-soft" />
        <path d="M110 170 H290 V230 C290 285 250 310 200 310 C150 310 110 285 110 230 Z" className="fill-brand" />
        <path d="M290 195 C340 195 340 258 286 258" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-brand" />
        <ellipse cx="200" cy="170" rx="90" ry="16" strokeWidth="6" className="fill-brand-strong stroke-brand" />

        <g transform="translate(330 110) rotate(-30)">
          <ellipse rx="18" ry="26" className="fill-brand-strong" />
          <path d="M0 -21 C-9 -6 9 6 0 21" fill="none" strokeWidth="3" className="stroke-brand-soft" />
        </g>
        <g transform="translate(72 130) rotate(25) scale(0.8)">
          <ellipse rx="18" ry="26" className="fill-brand-strong" />
          <path d="M0 -21 C-9 -6 9 6 0 21" fill="none" strokeWidth="3" className="stroke-brand-soft" />
        </g>
      </svg>
    </div>
  );
}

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
          className="relative overflow-hidden bg-linear-to-br from-brand-subtle via-background to-background"
        >
          <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 lg:min-h-160 lg:grid-cols-2 lg:px-16 lg:py-20">
            <div className="max-w-2xl">
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-border-soft bg-panel px-4 py-2">
                <Sparkles aria-hidden="true" className="size-4 text-brand" />
                <span className="text-medium font-semibold uppercase tracking-widest text-brand-strong">
                  Bienvenido a Coffee Flavor
                </span>
              </p>

              <h1
                id="hero-title"
                className="text-main font-heading leading-tight tracking-tight text-text-primary sm:text-display"
              >
                Un buen momento
                <span className="block text-brand-strong">
                  comienza con un gran sabor.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-body leading-relaxed text-text-secondary">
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
                  className="shadow-md"
                >
                  Explorar nuestro menú
                  <ArrowRight aria-hidden="true" className="size-5" />
                </Button>

                <Button size="lg" variant="cancel" onClick={scrollToAbout}>
                  Conócenos
                </Button>
              </div>

              {/* Indicador decorativo */}
              <div aria-hidden="true" className="mt-14 flex items-center gap-3">
                <span className="h-0.5 w-12 bg-brand" />
                <span className="text-small uppercase tracking-[0.2em] text-text-secondary sm:text-medium">
                  Calidad · Sabor · Experiencia
                </span>
              </div>
            </div>

            <HeroIllustration />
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
          className="bg-brand-soft px-6 py-16 sm:px-10"
        >
          <div className="mx-auto max-w-5xl text-center">
            <Coffee aria-hidden="true" className="mx-auto mb-5 size-10 text-brand-strong" />

            <h2 id="cta-title" className="text-title font-heading text-text-primary">
              ¿Listo para descubrir nuestros sabores?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-body leading-relaxed text-text-secondary">
              Explora nuestro menú y conoce todo lo que Coffee Flavor
              tiene preparado para ti.
            </p>

            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate(MENU_PATH)}
              className="mt-8 shadow-md"
            >
              Ver menú
              <ArrowRight aria-hidden="true" className="size-5" />
            </Button>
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