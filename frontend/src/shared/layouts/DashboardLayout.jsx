// Layout del panel
// - Enlace "Saltar al contenido" (visible solo al usar Tab).
// - Navbar fuera de <main> para separar las zonas de la página.
// - Fondo sólido del tema: sin fotos, para que nada compita con el contenido.
import { Outlet } from "react-router-dom";
import { Navbar } from "@/shared";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen w-full bg-background">
      <a
        href="#contenido"
        className="
          sr-only
          focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200]
          focus:rounded-full focus:bg-panel focus:px-4 focus:py-3
          focus:text-medium focus:text-text-primary focus:shadow-lg
          focus:outline-none focus:ring-2 focus:ring-focus-ring
        "
      >
        Saltar al contenido
      </a>

      <Navbar />

      <main id="contenido" tabIndex={-1} className="mx-auto focus:outline-none">
        <Outlet />
      </main>
    </div>
  );
}