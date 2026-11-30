
import { useState, useEffect } from "react";
import { Input, Select, Checkbox, Button, FileInput } from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { userSchema } from "../users/schemas/userSchema";
import Navbar from "@/shared/layouts/Navbar";
import { useNavigate } from "react-router-dom";
import backgroundImage from "@/assets/images/restaurant.jpg";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";
import { createUser } from "@/features/users/services/userServices";

const DATA_POLICY_URL =
  "https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0013_2019.htm";

export default function UserRegisterForm() {
  const [errors, setErrors] = useState({});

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
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar el registro del usuario?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/userList");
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
        text: "Debes aceptar la política de tratamiento de datos personales para continuar.",
      });

      return;
    }

    const dataToValidate = {
      ...formData,
      userImage: files,
    };

    const result = userSchema.safeParse(dataToValidate);

    if (!result.success) {
      console.log(result.error.issues);

      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al crear usuario",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const userData = {
        ...result.data,
        userImage: files,
        acceptedDataPolicy: result.data.acceptedDataPolicy,
      };

      console.log(
        "CONSENTIMIENTO ENVIADO:",
        userData.acceptedDataPolicy
      );

      const response = await createUser(userData);

      console.log("Usuario creado:", response);

      await showSuccessAlert({
        title: "Usuario creado correctamente",
        text: "El usuario se registró correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/userList");

    } catch (error) {
      console.error("Error al crear usuario:", error);

      await showUserErrorAlert({
        title: "Error al crear usuario",
        text: error.message || "No se pudo crear el usuario.",
      });

    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col font-sans bg-center bg-cover bg-no-repeat bg-image-themed"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <Navbar />

      <div className="flex-1 w-full p-3 sm:p-4 lg:p-6 flex items-center justify-center">
        <div className="w-full max-w-6xl min-w-0 bg-gradient-to-b from-gradient-start to-gradient-end rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-md relative">

          <Button
            variant="back"
            size="back"
            type="button"
            onClick={handleCancel}
          >
            <span>←</span> Atrás
          </Button>

          <div className="flex items-center gap-2 mt-6 sm:mt-8 mb-6 border-b border-brand-strong/30 pb-3">
            <div className="text-2xl text-brand-strong shrink-0">
              👤
              <span className="font-bold text-xl relative -top-2 -left-1">
                +
              </span>
            </div>

            <h2 className="text-brand-strong font-bold text-lg sm:text-xl uppercase tracking-wider">
              Registrar usuario
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">

              <div className="space-y-4 min-w-0">
                <Input
                  label="Nombre completo"
                  name="userName"
                  type="text"
                  value={formData.userName}
                  placeholder="Nombre completo"
                  htmlFor="user-name"
                  onChange={handleChange}
                  error={errors.userName}
                />

                <Select
                  label="Rol del usuario"
                  name="rol"
                  value={formData.rol}
                  htmlFor="rol"
                  onChange={handleChange}
                  options={[
                    { value: "administrador", label: "Administrador" },
                    { value: "cajero", label: "Cajero" },
                    { value: "mesero", label: "Mesero" },
                    { value: "cocinero", label: "Cocinero" },
                    { value: "invitado", label: "Invitado" },
                  ]}
                  error={errors.rol}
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
                  value={formData.userDocumentNumber}
                  placeholder="Número de documento"
                  htmlFor="user-document-number"
                  onChange={handleChange}
                  error={errors.userDocumentNumber}
                />
              </div>

              <div className="space-y-5 flex flex-col items-center min-w-0">
                <div className="w-full flex justify-center">
                  <FileInput
                    value={files}
                    onChange={(newFiles) => {
                      setFiles(newFiles);

                      setFormData((prev) => ({
                        ...prev,
                        userImage: newFiles,
                      }));
                    }}
                    multiple={false}
                    accept="image/*"
                  />
                </div>

                <div className="w-full">
                  <Input
                    label="Dirección"
                    name="userAddress"
                    type="text"
                    value={formData.userAddress}
                    placeholder="Dirección"
                    htmlFor="user-address"
                    onChange={handleChange}
                    error={errors.userAddress}
                  />
                </div>

                <div className="relative w-full">
                  <Input
                    label="Número telefónico"
                    name="userPhone"
                    type="tel"
                    value={formData.userPhone}
                    placeholder="Número telefónico"
                    htmlFor="user-phone"
                    onChange={handleChange}
                    error={errors.userPhone}
                  />

                  <button
                    type="button"
                    className="absolute right-0 -bottom-6 text-xs text-text-secondary flex items-center gap-1 hover:underline"
                  >
                    <span>+</span>
                    Agregar teléfono
                  </button>
                </div>
              </div>

              <div className="space-y-5 min-w-0 sm:col-span-2 lg:col-span-1">
                <Input
                  label="Correo electrónico"
                  name="userEmail"
                  type="email"
                  value={formData.userEmail}
                  placeholder="Correo electrónico"
                  htmlFor="user-email"
                  onChange={handleChange}
                  error={errors.userEmail}
                />

                <div className="relative">
                  <Input
                    label="Confirmar correo electrónico"
                    name="confirmEmail"
                    type="email"
                    value={formData.confirmEmail}
                    placeholder="Confirmar correo electrónico"
                    htmlFor="confirm-email"
                    onChange={handleChange}
                    error={errors.confirmEmail}
                  />

                  <button
                    type="button"
                    className="absolute right-0 -bottom-6 text-xs text-text-secondary flex items-center gap-1 hover:underline"
                  >
                    <span>+</span>
                    Agregar correo
                  </button>
                </div>

                <Input
                  label="Contraseña"
                  name="userPassword"
                  type="password"
                  value={formData.userPassword}
                  placeholder="Escribe tu contraseña"
                  htmlFor="user-password"
                  onChange={handleChange}
                  error={errors.userPassword}
                />
              </div>

            </div>

            <div className="pt-4">
              <div className="flex flex-col gap-2">
                <Checkbox
                  id="acceptedDataPolicy"
                  name="acceptedDataPolicy"
                  label="Acepto la política de tratamiento de datos personales del SENA."
                  checked={formData.acceptedDataPolicy}
                  onChange={(e) => {
                    handleChange(e);

                    setErrors((prev) => ({
                      ...prev,
                      acceptedDataPolicy: "",
                    }));
                  }}
                />

                <a
                  href={DATA_POLICY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center self-start rounded-sm text-medium font-medium text-brand underline underline-offset-2 transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  Consultar política de tratamiento de datos personales
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>

                {errors.acceptedDataPolicy && (
                  <p role="alert" className="text-small text-error">
                    {errors.acceptedDataPolicy}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-6 border-brand-strong/20 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-6">

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 bg-brand-subtle p-3 rounded-xl px-4 sm:px-5 border border-brand-soft w-full sm:w-fit">

                <span className="font-bold text-text-secondary text-sm uppercase">
                  Estado:
                </span>

                <div className="flex flex-wrap gap-4">
                  <Checkbox
                    id="isActive"
                    name="isActive"
                    label="Activo"
                    checked={formData.isActive}
                    onChange={handleChange}
                  />

                  <Checkbox
                    id="isInactive"
                    name="isInactive"
                    label="Inactivo"
                    checked={!formData.isActive}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        isActive: !e.target.checked,
                      }));
                    }}
                  />
                </div>

              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto sm:self-end">

                <Button
                  variant="cancel"
                  size="cancel"
                  type="button"
                  onClick={handleCancel}
                >
                  Cancelar
                </Button>

                <Button
                  variant="finish"
                  size="finish"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Guardando..." : "Finalizar"}
                </Button>

              </div>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
