
import { useState, useEffect } from "react";
import { Input, Select, Checkbox, Button, FileInput } from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { userUpdateSchema } from "../../users/schemas/userSchema";
import {
  getAllUsers,
  updateUser,
} from "../../users/services/userServices.js";
import Navbar from "@/shared/layouts/Navbar";
import { useNavigate, useParams } from "react-router-dom";
import backgroundImage from "@/assets/images/restaurant.jpg";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const DATA_POLICY_URL =
  "https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0013_2019.htm";

export default function UpdateUser() {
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    getDocumentTypes()
      .then(setDocumentTypes)
      .catch((error) => {
        console.error("Error al cargar tipos de documento:", error);
      });
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true);

        const users = await getAllUsers();

        const userData = users.find(
          (user) => Number(user.id) === Number(id)
        );

        if (!userData) {
          await showUserErrorAlert({
            title: "Usuario no encontrado",
            text: "No se encontró el usuario seleccionado.",
          });

          navigate("/dashboard/userList");
          return;
        }

        const currentImage = userData.user_image || null;

        setFormData({
          userName: userData.user_name || "",
          userEmail: userData.user_email || "",
          confirmEmail:
            userData.confirm_email || userData.user_email || "",
          userPhone: userData.user_phone || "",
          userAddress: userData.user_address || "",
          userDocumentTypes: userData.user_document_types || "",
          userDocumentNumber: userData.user_document_number || "",
          userPassword: "",
          userImage: currentImage ? [currentImage] : [],
          isStaff: userData.is_staff ?? false,
          isActive: userData.is_active ?? true,
          isSuperUser: userData.is_superuser ?? false,
          rol: userData.rol || "invitado",
          acceptedDataPolicy: userData.accepted_data_policy === true,
        });

        setFiles(currentImage ? [currentImage] : []);

      } catch (error) {
        console.error("Error al cargar el usuario:", error);

        await showUserErrorAlert({
          title: "Error al cargar usuario",
          text: "No fue posible obtener la información del usuario.",
        });

        navigate("/dashboard/userList");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadUser();
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar la actualización del usuario?",
      text: "Si realizas esta acción, no se guardarán los cambios realizados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/userList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const validationData = {
      ...formData,
      userImage: formData.userImage.filter(
        (item) => typeof File !== "undefined" && item instanceof File
      ),
    };

    if (validationData.userImage.length === 0) {
      delete validationData.userImage;
    }

    const result = userUpdateSchema.safeParse(validationData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al actualizar usuario",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const userData = {
        userName: result.data.userName,
        userEmail: result.data.userEmail,
        confirmEmail: result.data.confirmEmail,
        userPhone: result.data.userPhone,
        userAddress: result.data.userAddress,
        userDocumentTypes: result.data.userDocumentTypes,
        userDocumentNumber: result.data.userDocumentNumber,
        userPassword: result.data.userPassword.trim(),
        userImage: files,
        isStaff: result.data.isStaff,
        isActive: result.data.isActive,
        isSuperUser: result.data.isSuperUser,
        rol: result.data.rol,
        acceptedDataPolicy: result.data.acceptedDataPolicy,
      };

      console.log(
        "CONSENTIMIENTO ENVIADO:",
        userData.acceptedDataPolicy
      );

      await updateUser(id, userData);

      await showSuccessAlert({
        title: "Usuario actualizado",
        text: "La información del usuario se actualizó correctamente.",
        confirmButtonText: "Aceptar",
      });

      navigate("/dashboard/userList");

    } catch (error) {
      console.error("Error al actualizar usuario:", error);

      await showUserErrorAlert({
        title: "Error al actualizar usuario",
        text: error.message || "No fue posible actualizar el usuario.",
      });

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-center bg-cover bg-no-repeat bg-image-themed p-4"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div className="bg-panel p-6 rounded-xl shadow-md">
          <p className="text-text-primary font-semibold">
            Cargando información del usuario...
          </p>
        </div>
      </div>
    );
  }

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
              Actualizar usuario
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">

              <div className="space-y-4 min-w-0">
                <Input
                  label="Actualizar - Nombre completo"
                  name="userName"
                  type="text"
                  value={formData.userName}
                  placeholder="Nombre completo"
                  htmlFor="user-name"
                  onChange={handleChange}
                  error={errors.userName}
                />

                <Select
                  label="Actualizar - Rol del usuario"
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
                  label="Actualizar - Tipo de documento"
                  name="userDocumentTypes"
                  value={formData.userDocumentTypes}
                  htmlFor="userDocumentTypes"
                  onChange={handleChange}
                  options={documentTypes}
                  error={errors.userDocumentTypes}
                />

                <Input
                  label="Actualizar - Número de documento"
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
                    label="Actualizar - Dirección"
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
                    label="Actualizar - Número telefónico"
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
                  label="Actualizar - Correo electrónico"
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
                    label="Actualizar - Confirmar correo electrónico"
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
                  label="Actualizar - Contraseña"
                  name="userPassword"
                  type="password"
                  value={formData.userPassword}
                  placeholder="Deja vacío para conservar la contraseña actual"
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
                  onChange={handleChange}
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
