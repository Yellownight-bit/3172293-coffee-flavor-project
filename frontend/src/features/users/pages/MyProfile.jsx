// Página MyProfile (módulo Usuarios)
// Muestra los datos del usuario que inició sesión y, si es administrador,
// permite configurar el correo de soporte.
// - Colores solo con tokens: se ve bien en tema claro y oscuro.
// - Usa los componentes compartidos Input y Button.
// - Los mensajes se anuncian con role y no dependen solo del color (texto + ícono).
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  FileText,
  CalendarDays,
  ShieldCheck,
  BriefcaseBusiness,
  Pencil,
  ArrowLeft,
  CircleCheck,
  CircleX,
  Save,
  Headset,
} from "lucide-react";

import { Button, Input } from "@/shared";
import { getMyProfile } from "../services/userServices.js";
import { API_URL } from "@/features/config";
import SupportContact from "@/features/support/components/SupportContact";
import {
  getSupportEmail,
  updateSupportEmail,
} from "@/features/support/services/supportService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Estilos repetidos
const CARD = "rounded-2xl border border-border-soft bg-panel p-6 shadow-sm";
const ICON_BOX =
  "flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong";

export default function MyProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const [supportEmail, setSupportEmail] = useState("");
  const [savingSupportEmail, setSavingSupportEmail] = useState(false);
  const [supportMessage, setSupportMessage] = useState("");
  const [supportError, setSupportError] = useState("");

  const isAdmin = sessionStorage.getItem("rol") === "administrador";

  // Cargar el perfil
  useEffect(() => {
    getMyProfile()
      .then(setUser)
      .catch((error) => {
        console.error("Error al cargar el perfil:", error);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // Cargar el correo de soporte (solo administrador)
  useEffect(() => {
    if (!isAdmin) return;

    getSupportEmail()
      .then(setSupportEmail)
      .catch((error) => {
        console.error("Error al consultar el correo de soporte:", error);
        setSupportError("No fue posible cargar el correo de soporte.");
      });
  }, [isAdmin]);

  const getImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith("http")) return image;

    const serverUrl = API_URL.replace(/\/api\/?$/, "");

    return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
  };

  const getUserType = () => {
    if (user?.rol) {
      return user.rol.charAt(0).toUpperCase() + user.rol.slice(1);
    }

    return "Sin rol asignado";
  };

  const formatDate = (date) => {
    if (!date) return "Sin registrar";

    return new Date(date).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const profileImage = getImageUrl(user?.user_image);

  const handleEdit = () => {
    navigate(`/UpdateUser/${user.id}`);
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSupportEmailChange = (e) => {
    setSupportEmail(e.target.value);
    setSupportMessage("");
    setSupportError("");
  };

  const handleUpdateSupportEmail = async (e) => {
    e.preventDefault();

    setSupportMessage("");
    setSupportError("");

    const normalizedEmail = supportEmail.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setSupportError("Ingresa un correo electrónico válido.");
      return;
    }

    try {
      setSavingSupportEmail(true);

      const savedEmail = await updateSupportEmail(normalizedEmail);

      setSupportEmail(savedEmail);
      setSupportMessage("Correo de soporte actualizado correctamente.");
    } catch (error) {
      console.error("Error al actualizar el correo de soporte:", error);
      setSupportError(error.message);
    } finally {
      setSavingSupportEmail(false);
    }
  };

  const profileDetails = [
    { label: "Tipo de documento", value: user?.user_document_types, icon: FileText },
    { label: "Número de documento", value: user?.user_document_number, icon: ShieldCheck },
    { label: "Correo electrónico", value: user?.user_email, icon: Mail },
    { label: "Número telefónico", value: user?.user_phone, icon: Phone },
    { label: "Dirección", value: user?.user_address, icon: MapPin },
    { label: "Fecha de registro", value: formatDate(user?.created_at), icon: CalendarDays },
  ];

  // Estado de carga
  if (loading) {
    return (
      <div role="status" className="flex min-h-96 flex-col items-center justify-center gap-4 p-6">
        <div
          aria-hidden="true"
          className="size-10 animate-spin rounded-full border-4 border-border border-t-brand"
        />
        <p className="text-medium text-text-secondary">Cargando tu perfil...</p>
      </div>
    );
  }

  // Error al cargar
  if (!user) {
    return (
      <div className="p-6">
        <div
          role="alert"
          className="mx-auto flex max-w-md flex-col items-center gap-5 rounded-2xl border border-border-soft bg-panel p-8 text-center text-text-primary shadow-lg"
        >
          <div
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full bg-error-soft text-error"
          >
            <UserRound className="size-8" />
          </div>

          <div>
            <h1 className="text-subtitle font-heading">
              No fue posible cargar tu perfil
            </h1>
            <p className="mt-2 text-medium text-text-secondary">
              Ocurrió un problema al consultar tu información.
            </p>
          </div>

          <Button variant="primary" onClick={() => navigate("/HomePage")}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mx-auto w-full max-w-6xl rounded-2xl border border-panel/40 bg-panel/80 p-6 text-text-primary shadow-lg backdrop-blur-md">

        {/* Encabezado */}
        <header className="mb-6">
          <Button variant="cancel" size="sm" onClick={handleBack} className="gap-2">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Atrás
          </Button>

          <p className="mt-6 text-small font-semibold uppercase tracking-wider text-brand-strong">
            Cuenta personal
          </p>

          <h1 className="mt-1 text-title font-heading">Mi perfil</h1>

          <p className="mt-2 text-medium text-text-secondary">
            Consulta tu información personal y los datos de tu cuenta.
          </p>
        </header>

        {/* Contenido principal */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Tarjeta de presentación */}
          <section aria-labelledby="profile-name" className={`${CARD} flex flex-col items-center`}>
            <div className="flex size-36 items-center justify-center overflow-hidden rounded-full border-4 border-border-soft bg-panel-muted">
              {profileImage && !imageError ? (
                <img
                  src={profileImage}
                  alt={`Fotografía de ${user.user_name}`}
                  className="size-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <span aria-hidden="true" className="text-title font-heading text-text-secondary">
                  {getInitials(user.user_name)}
                </span>
              )}
            </div>

            <h2 id="profile-name" className="mt-5 break-words text-center text-subtitle font-heading">
              {user.user_name}
            </h2>

            <p className="mt-1 text-medium text-text-secondary">{getUserType()}</p>

            <hr className="my-6 w-full border-border-soft" />

            {/* Estado de la cuenta */}
            <div className="flex w-full items-center justify-between gap-3">
              <span className="text-medium font-semibold">Estado de la cuenta</span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-small font-semibold ${
                  user.is_active
                    ? "border-success bg-panel text-text-primary"
                    : "border-error bg-error-soft text-error"
                }`}
              >
                {user.is_active ? (
                  <CircleCheck aria-hidden="true" className="size-4 text-success" />
                ) : (
                  <CircleX aria-hidden="true" className="size-4" />
                )}
                {user.is_active ? "Activa" : "Inactiva"}
              </span>
            </div>

            <hr className="my-5 w-full border-border-soft" />

            {/* Tipo de cuenta */}
            <div className="flex w-full items-center gap-3">
              <div aria-hidden="true" className={ICON_BOX}>
                <BriefcaseBusiness className="size-5" />
              </div>

              <div className="min-w-0">
                <p className="text-small text-text-secondary">Tipo de usuario</p>
                <p className="text-medium font-semibold">{getUserType()}</p>
              </div>
            </div>

            <div className="mt-auto flex w-full justify-center pt-8">
              <Button variant="primary" onClick={handleEdit} className="gap-2">
                <Pencil aria-hidden="true" className="size-4" />
                Editar mi información
              </Button>
            </div>
          </section>

          {/* Información personal */}
          <section aria-labelledby="personal-info-title" className={`${CARD} lg:col-span-2 sm:p-8`}>
            <div className="mb-7 flex items-center gap-3">
              <div aria-hidden="true" className={ICON_BOX}>
                <UserRound className="size-5" />
              </div>

              <div>
                <h2 id="personal-info-title" className="text-subtitle font-heading">
                  Información personal
                </h2>
                <p className="text-medium text-text-secondary">
                  Datos registrados en Coffee Flavor
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {profileDetails.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex min-w-0 items-start gap-3">
                  <div aria-hidden="true" className={ICON_BOX}>
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <dt className="mb-1 text-small text-text-secondary">{label}</dt>
                    <dd className="break-words text-medium font-semibold">
                      {value || "Sin registrar"}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            {/* Nota informativa */}
            <div className="mt-8 flex items-start gap-3 rounded-xl border border-border-soft bg-panel-muted p-4">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-strong" />

              <div>
                <p className="text-medium font-semibold">Información de tu cuenta</p>
                <p className="mt-1 text-medium text-text-secondary">
                  Puedes actualizar tus datos personales desde la opción
                  "Editar mi información". Mantén tus datos actualizados
                  para facilitar la gestión de tu cuenta.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Configuración del correo de soporte: solo administrador */}
        {isAdmin && (
          <section aria-labelledby="support-title" className={`${CARD} mt-6 sm:p-8`}>
            <div className="mb-6 flex items-center gap-3">
              <div aria-hidden="true" className={ICON_BOX}>
                <Headset className="size-5" />
              </div>

              <div>
                <h2 id="support-title" className="text-subtitle font-heading">
                  Correo de soporte
                </h2>
                <p className="text-medium text-text-secondary">
                  Configura el correo al que los usuarios podrán escribir
                  cuando necesiten ayuda.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateSupportEmail} noValidate>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Input
                  label="Correo electrónico de soporte"
                  name="supportEmail"
                  type="email"
                  value={supportEmail}
                  onChange={handleSupportEmailChange}
                  placeholder="soporte@coffeeflavor.com"
                  leadingIcon={Mail}
                  error={supportError}
                  required
                  className="flex-1"
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={savingSupportEmail}
                  className="shrink-0 sm:mt-5"
                >
                  <Save aria-hidden="true" className="size-5" />
                  {savingSupportEmail ? "Guardando..." : "Guardar"}
                </Button>
              </div>

              {supportMessage && (
                <p
                  role="status"
                  className="mt-3 flex items-center gap-2 text-medium text-text-primary"
                >
                  <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
                  {supportMessage}
                </p>
              )}
            </form>
          </section>
        )}
      </div>

      {/* Contacto de soporte visible para todos */}
      <SupportContact />
    </div>
  );
}