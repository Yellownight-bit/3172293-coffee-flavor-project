// Componente Navbar

import { useEffect, useState } from "react";
import {
  Menu,
  Coffee,
  House,
  KeyRound,
  Utensils,
  Image,
  Users,
  Package,
  Boxes,
  Truck,
  ClipboardList,
  ChefHat,
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
  User,
} from "lucide-react";

import {
  IconButton,
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
  SearchField,
} from "@/shared";

import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  showOpsAlert,
  showConfirmLogoutAlert,
} from "@/shared/services/alertService";
import useTheme from "@/shared/context/useTheme";
import { logout } from "@/features/auth/services/logoutService";
import { getMyProfile } from "@/features/users/services/userServices.js";
import { API_URL } from "@/features/config";
import usePermissions from "@/features/access/hooks/usePermissions";

// Enlaces principales (barra en escritorio, menú en móvil)
const NAV_LINKS = [
  { to: "/HomePage", label: "Inicio", icon: House },
  { to: "/dashboard/access", label: "Permisos", icon: KeyRound, adminOnly: true },
  { to: "/dashboard/readMenu", label: "Menú", icon: Utensils },
];

// Enlaces del menú desplegable
const MENU_LINKS = [
  { to: "/dashboard/userList", label: "Usuarios", icon: Users, permission: "list_user" },
  { to: "/dashboard/productList", label: "Productos", icon: Package, permission: "list_product" },
  { to: "/dashboard/inventoryList", label: "Inventario", icon: Boxes, permission: "list_inventory" },
  { to: "/dashboard/supplierList", label: "Proveedores", icon: Truck, permission: "list_supplier" },
  { to: "/dashboard/orderList", label: "Órdenes", icon: ClipboardList, permission: "list_order" },
  { to: "/dashboard/kitchen", label: "Cocina", icon: ChefHat, permission: "prepare_order" },
  { to: "/dashboard/access", label: "Gestión permisos", icon: ShieldCheck, adminOnly: true },
];

const MENU_PERMISSIONS = MENU_LINKS.map((link) => link.permission).filter(Boolean);

// Arma la URL completa de la foto guardada en el backend
const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  const serverUrl = API_URL.replace(/\/api\/?$/, "");
  return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

// Iniciales: primera letra de las dos primeras palabras ("Jacobo Agudelo" → "JA")
const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

// Estilo de los enlaces de la barra (resalta la página actual)
const navLinkClass = ({ isActive }) => `
  flex min-h-12 items-center gap-4 rounded-full px-3 text-medium transition-colors
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
  [&_svg]:size-5 [&_svg]:shrink-0
  ${isActive
    ? "bg-brand-soft font-semibold text-text-primary"
    : "text-text-primary hover:bg-panel-muted"}
`;

const showUnavailable = () =>
  showOpsAlert({
    title: "Ops, hubo un error",
    text: "Esta opción no está disponible en este momento.",
  });

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [profile, setProfile] = useState(null);
  const [imageError, setImageError] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { permissions } = usePermissions(MENU_PERMISSIONS);

  const isAdmin = sessionStorage.getItem("rol") === "administrador";

  // Solo se muestran los enlaces que el usuario puede abrir
  const canSee = (link) =>
    (!link.adminOnly || isAdmin) &&
    (!link.permission || permissions[link.permission]);

  const navLinks = NAV_LINKS.filter(canSee);
  const menuLinks = MENU_LINKS.filter(canSee);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userData = await getMyProfile();
        setProfile(userData);
      } catch (error) {
        console.error("Error al cargar el perfil:", error);
      }
    };

    loadProfile();
  }, []);

  const profileImage = getImageUrl(profile?.user_image);
  const initials = getInitials(profile?.user_name);

  // Cerrar sesión (lógica de auth: sin cambios)
  const handleLogout = async () => {
    const result = await showConfirmLogoutAlert();

    if (result.isConfirmed) {
      await logout();
      navigate("/auth", { replace: true });
    }
  };

  // Buscar: lleva a la lista de productos filtrada
  const handleSearch = (value) => {
    const term = value.trim();
    navigate(
      term
        ? `/dashboard/productList?buscar=${encodeURIComponent(term)}`
        : "/dashboard/productList"
    );
  };

  return (
    <nav
      aria-label="Navegación principal"
      className="w-full border-b border-border-soft bg-surface-alt text-text-primary"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        {/* Marca: ícono y nombre en texto. Entre md y xl solo el ícono, para que quepan los enlaces y el buscador */}
        <Link
          to="/HomePage"
          aria-label="Coffee Flavor - Inicio"
          className="flex shrink-0 items-center gap-2 rounded-xl pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"
          >
            <Coffee className="size-6" />
          </span>

          <span
            aria-hidden="true"
            className="whitespace-nowrap text-body leading-none tracking-tight text-text-primary sm:text-subtitle md:hidden xl:inline"
          >
            <span className="font-heading">Coffee</span> Flavor
          </span>
        </Link>

        {/* Enlaces principales (escritorio) */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={navLinkClass}>
                <Icon aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}

          <li>
            <button
              type="button"
              onClick={showUnavailable}
              className={navLinkClass({ isActive: false })}
            >
              <Image aria-hidden="true" />
              Multimedia
            </button>
          </li>
        </ul>

        <div className="flex items-center gap-2">
          {/* Buscador */}
          <SearchField
            value={search}
            onChange={setSearch}
            onSubmit={handleSearch}
            placeholder="Buscar productos..."
            size="md"
            variant="outlined"
            className="hidden w-56 sm:flex lg:w-72"
          />

          {/* Menú */}
          <Dropdown>
            <DropdownTrigger>
              <IconButton ariaLabel="Menú de usuario">
                <Menu />
              </IconButton>
            </DropdownTrigger>

            <DropdownContent>
              {/* En móvil: enlaces principales */}
              {navLinks.map(({ to, label, icon: Icon }) => (
                <DropdownItem key={`m-${to}`} to={to} className="md:hidden">
                  <Icon aria-hidden="true" />
                  {label}
                </DropdownItem>
              ))}
              <DropdownItem onClick={showUnavailable} className="md:hidden">
                <Image aria-hidden="true" />
                Multimedia
              </DropdownItem>

              {menuLinks.map(({ to, label, icon: Icon }) => (
                <DropdownItem key={to} to={to}>
                  <Icon aria-hidden="true" />
                  {label}
                </DropdownItem>
              ))}

              {/* Cambiar tema */}
              <DropdownItem onClick={toggleTheme} className="mt-2 border-t border-border-soft pt-2">
                {theme === "light" ? (
                  <>
                    <Moon aria-hidden="true" />
                    Modo oscuro
                  </>
                ) : (
                  <>
                    <Sun aria-hidden="true" />
                    Modo claro
                  </>
                )}
              </DropdownItem>

              {/* Cerrar sesión */}
              <DropdownItem onClick={handleLogout}>
                <LogOut aria-hidden="true" />
                Cerrar sesión
              </DropdownItem>
            </DropdownContent>
          </Dropdown>

          {/* Mi perfil */}
          <Link
            to="/dashboard/myProfile"
            aria-label="Mi perfil"
            title="Mi perfil"
            className="
              flex size-12 shrink-0 items-center justify-center overflow-hidden
              rounded-full border border-border bg-panel
              transition-colors hover:border-brand
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
            "
          >
            {profileImage && !imageError ? (
              <img
                src={profileImage}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : initials ? (
              <span className="text-medium font-semibold text-text-secondary">
                {initials}
              </span>
            ) : (
              <User aria-hidden="true" className="size-6 text-text-secondary" />
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}