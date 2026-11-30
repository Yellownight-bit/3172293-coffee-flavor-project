// Componente PasswordLayout (módulo Contraseña)
// Marco común de las 3 pantallas de recuperación de contraseña.
// - Mismo estilo que el inicio de sesión (AuthLayout): fondo del tema y tarjeta bg-panel.
// - Colores solo con tokens: se ve bien en tema claro y oscuro.
// - Un solo h1 por pantalla y un enlace opcional para volver.
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SupportContact from "@/features/support/components/SupportContact";

const linkStyles =
  "inline-flex min-h-12 items-center gap-2 rounded-sm text-medium font-medium text-text-primary underline underline-offset-2 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

export default function PasswordLayout({
  title,
  description,
  backLink, // { to: "/auth", label: "Volver al inicio de sesión" }
  children,
}) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center overflow-y-auto bg-background p-4 sm:p-6">
      <div className="w-full max-w-110">
        <section
          aria-labelledby="password-title"
          className="rounded-2xl border border-border-soft bg-panel p-5 shadow-lg sm:p-7"
        >
          <header className="mb-5">
            <h1 id="password-title" className="font-heading text-title text-text-primary">
              {title}
            </h1>

            {description && (
              <p className="mt-1 text-medium text-text-secondary">{description}</p>
            )}
          </header>

          {children}

          {backLink && (
            <div className="mt-4 flex justify-center">
              <Link to={backLink.to} className={linkStyles}>
                <ArrowLeft aria-hidden="true" className="size-4" />
                {backLink.label}
              </Link>
            </div>
          )}
        </section>

        <footer className="mt-4 text-center">
          <p className="text-small text-text-secondary">
            Coffee Flavor © 2026 · Todos los derechos reservados
          </p>
        </footer>
      </div>

      <SupportContact />
    </main>
  );
}