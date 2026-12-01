// Página CreateUserLogin (registro público)
// Formulario de registro desde el login, sin iniciar sesión.
// - Mismo marco que los formularios del panel (FormPage + plantilla B), sin Navbar.
// - Sin Rol ni Estado en pantalla: todo registro nuevo queda como "invitado" y activo.
//   Un administrador le asigna el rol después desde el panel.
//   (El backend también debe forzarlo en /register: pendiente en task/72.)
// - autoComplete para que el navegador llene cada campo con el dato correcto.
import { useState, useEffect } from "react";
import { UserPlus } from "lucide-react";
import {
  Input,
  Select,
  Checkbox,
  Button,
  FileInput,
  FormPage,
  FormLayout,
  FormSection,
  FormActions,
} from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { userSchema } from "../users/schemas/userSchema";
import { registerUser } from "@/features/users/services/userServices";
import { useNavigate } from "react-router-dom";
import SupportContact from "@/features/support/components/SupportContact";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const DATA_POLICY_URL =
  "https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0013_2019.htm";

const POLICY_LINK =
  "inline-flex min-h-12 items-center self-start rounded-sm text-medium font-medium text-brand underline underline-offset-2 transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

export default function CreateUserLogin() {
  const [errors, setErrors] = useState({});

  // rol, isActive, isStaff e isSuperUser no se muestran: van fijos
  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    confirmEmail: "",
    userPhone: "",
    userAddress: "",
    userDocumentTypes: "",
    userDocumentNumber: "",
    userPassword: "",
    userImage: [],
    isStaff: false,
    isActive: true,
    isSuperUser: false,
    rol: "invitado",
    acceptedDataPolicy: false,
  });

  const [files, setFiles] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    getDocumentTypes()
      .then(setDocumentTypes)
      .catch((error) => {
        console.error("Error al cargar tipos de documento:", error);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleFileChange = (newFiles) => {
    setFiles(newFiles);

    setFormData((prev) => ({
      ...prev,
      userImage: newFiles,
    }));

    setErrors((prev) => ({
      ...prev,
      userImage: "",
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar el registro?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/auth");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!formData.acceptedDataPolicy) {
      setErrors((prev) => ({
        ...prev,
        acceptedDataPolicy:
          "Debes aceptar la política de tratamiento de datos personales.",
      }));

      await showUserErrorAlert({
        title: "Aceptación requerida",
        text: "Debes aceptar la política de tratamiento de datos personales para registrarte.",
      });

      return;
    }

    const result = userSchema.safeParse({
      ...formData,
      userImage: files,
    });

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al registrarte",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const userData = new FormData();

      Object.entries(result.data).forEach(([key, value]) => {
        if (key !== "userImage") {
          userData.append(key, value);
        }
      });

      if (files[0]) {
        userData.append("userImage", files[0]);
      }

      await registerUser(userData);

      await showSuccessAlert({
        title: "Registro exitoso",
        text: "Tu cuenta se creó correctamente. Ya puedes iniciar sesión.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/auth");
    } catch (error) {
      console.error("Error al registrar usuario:", error);

      await showUserErrorAlert({
        title: "Error al registrarte",
        text: error.message || "No fue posible completar el registro.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Columna lateral: solo la foto (rol y estado los asigna un administrador)
  const aside = (
    <div className="flex flex-col items-center gap-2">
      <p className="text-small text-text-secondary">Foto de perfil (opcional)</p>
      <FileInput
        value={files}
        onChange={handleFileChange}
        multiple={false}
        accept="image/*"
      />
    </div>
  );

  return (
    <main className="min-h-dvh w-full bg-background">
      <FormPage
        title="Crear cuenta"
        description="Completa tus datos para registrarte en Coffee Flavor."
        icon={UserPlus}
        onBack={handleCancel}
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          <FormLayout aside={aside}>
            <FormSection title="Datos personales">
              <Input
                className="sm:col-span-2"
                label="Nombre completo"
                name="userName"
                type="text"
                autoComplete="name"
                value={formData.userName}
                placeholder="Nombre completo"
                htmlFor="user-name"
                onChange={handleChange}
                error={errors.userName}
              />

              <Select
                label="Tipo de documento"
                name="userDocumentTypes"
                value={formData.userDocumentTypes}
                htmlFor="userDocumentTypes"
                onChange={handleChange}
                options={documentTypes}
                error={errors.userDocumentTypes}
              />

              <Input
                label="Número de documento"
                name="userDocumentNumber"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={formData.userDocumentNumber}
                placeholder="Número de documento"
                htmlFor="user-document-number"
                onChange={handleChange}
                error={errors.userDocumentNumber}
              />
            </FormSection>

            <FormSection title="Contacto">
              <Input
                label="Correo electrónico"
                name="userEmail"
                type="email"
                autoComplete="email"
                value={formData.userEmail}
                placeholder="Correo electrónico"
                htmlFor="user-email"
                onChange={handleChange}
                error={errors.userEmail}
              />

              <Input
                label="Confirmar correo electrónico"
                name="confirmEmail"
                type="email"
                autoComplete="off"
                value={formData.confirmEmail}
                placeholder="Confirmar correo electrónico"
                htmlFor="confirm-email"
                onChange={handleChange}
                error={errors.confirmEmail}
              />

              <Input
                label="Número telefónico"
                name="userPhone"
                type="tel"
                autoComplete="tel"
                value={formData.userPhone}
                placeholder="Número telefónico"
                htmlFor="user-phone"
                onChange={handleChange}
                error={errors.userPhone}
              />

              <Input
                label="Dirección"
                name="userAddress"
                type="text"
                autoComplete="street-address"
                value={formData.userAddress}
                placeholder="Dirección"
                htmlFor="user-address"
                onChange={handleChange}
                error={errors.userAddress}
              />
            </FormSection>

            <FormSection title="Acceso">
              <Input
                label="Contraseña"
                name="userPassword"
                type="password"
                autoComplete="new-password"
                value={formData.userPassword}
                placeholder="Escribe tu contraseña"
                htmlFor="user-password"
                onChange={handleChange}
                error={errors.userPassword}
              />
            </FormSection>
          </FormLayout>

          {/* Política de datos */}
          <div className="flex flex-col gap-2">
            <Checkbox
              id="acceptedDataPolicy"
              name="acceptedDataPolicy"
              label="He leído y acepto la política de tratamiento de datos personales del SENA."
              checked={formData.acceptedDataPolicy}
              onChange={handleChange}
            />

            <a href={DATA_POLICY_URL} target="_blank" rel="noopener noreferrer" className={POLICY_LINK}>
              Consultar política de tratamiento de datos personales
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>

            {errors.acceptedDataPolicy && (
              <p role="alert" className="text-small text-error">
                {errors.acceptedDataPolicy}
              </p>
            )}
          </div>

          <FormActions>
            <Button variant="cancel" type="button" onClick={handleCancel}>
              Cancelar
            </Button>

            <Button variant="finish" type="submit" disabled={saving}>
              {saving ? "Registrando..." : "Crear cuenta"}
            </Button>
          </FormActions>
        </form>
      </FormPage>

      <SupportContact />
    </main>
  );
};