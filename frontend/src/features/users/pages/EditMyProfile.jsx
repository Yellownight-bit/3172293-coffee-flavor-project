// Página EditMyProfile (módulo Usuarios)

import { useState, useEffect } from "react";
import { UserPen } from "lucide-react";
import {
  Input,
  Select,
  Button,
  ImageDropzone,
  FormPage,
  FormLayout,
  FormSection,
} from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { userUpdateSchema } from "../schemas/userSchema";
import { getMyProfile, updateMyProfile } from "../services/userServices.js";
import { logout } from "@/features/auth/services/logoutService";
import { useNavigate } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const FORM_ID = "edit-my-profile-form";

const PROFILE_PATH = "/dashboard/myProfile";

// Regresa a Mi perfil sin agregar otra entrada al historial
const returnToProfile = (navigate) => {
  if (window.history.state?.idx > 0) {
    navigate(-1);
  } else {
    navigate(PROFILE_PATH, { replace: true });
  }
};

export default function EditMyProfile() {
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
    acceptedDataPolicy: true,
  });

  const [files, setFiles] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    getDocumentTypes()
      .then(setDocumentTypes)
      .catch((error) => {
        console.error("Error al cargar tipos de documento:", error);
      });
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getMyProfile();
        const currentImage = profile.user_image || null;

        setFormData({
          userName: profile.user_name || "",
          userEmail: profile.user_email || "",
          confirmEmail: profile.confirm_email || profile.user_email || "",
          userPhone: profile.user_phone || "",
          userAddress: profile.user_address || "",
          userDocumentTypes: profile.user_document_types || "",
          userDocumentNumber: profile.user_document_number || "",
          userPassword: "",
          userImage: currentImage ? [currentImage] : [],
          isStaff: profile.is_staff ?? false,
          isActive: profile.is_active ?? true,
          isSuperUser: profile.is_superuser ?? false,
          rol: profile.rol || "invitado",
          acceptedDataPolicy: profile.accepted_data_policy === true,
        });

        setFiles(currentImage ? [currentImage] : []);
      } catch (error) {
        console.error("Error al cargar el perfil:", error);

        await showUserErrorAlert({
          title: "Error al cargar tu perfil",
          text: "No fue posible obtener tu información.",
        });

        returnToProfile(navigate);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (newFiles) => {
    setFiles(newFiles);

    setFormData((prev) => ({
      ...prev,
      userImage: newFiles,
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar la edición de tu perfil?",
      text: "Si realizas esta acción, no se guardarán los cambios realizados.",
    });

    if (result.isConfirmed) {
      returnToProfile(navigate);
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
        title: "Error al actualizar tu perfil",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const response = await updateMyProfile({
        userName: result.data.userName,
        userEmail: result.data.userEmail,
        confirmEmail: result.data.confirmEmail,
        userPhone: result.data.userPhone,
        userAddress: result.data.userAddress,
        userDocumentTypes: result.data.userDocumentTypes,
        userDocumentNumber: result.data.userDocumentNumber,
        userPassword: result.data.userPassword.trim(),
        userImage: files,
      });

      if (response.passwordChanged) {
        await showSuccessAlert({
          title: "Perfil actualizado",
          text: "Tu contraseña cambió. Inicia sesión de nuevo con la nueva contraseña.",
          confirmButtonText: "Aceptar",
        });

        await logout();
        navigate("/auth", { replace: true });
        return;
      }

      await showSuccessAlert({
        title: "Perfil actualizado",
        text: "Tu información se actualizó correctamente.",
        confirmButtonText: "Aceptar",
      });

      returnToProfile(navigate);
    } catch (error) {
      console.error("Error al actualizar el perfil:", error);

      await showUserErrorAlert({
        title: "Error al actualizar tu perfil",
        text: error.message || "No fue posible actualizar tu perfil.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center p-6">
        <p className="rounded-xl bg-panel px-6 py-4 text-medium font-semibold text-text-primary shadow-md">
          Cargando tu información...
        </p>
      </div>
    );
  }

  const media = (
    <ImageDropzone
      label="Foto de perfil"
      value={files}
      onChange={handleFileChange}
      error={errors.userImage}
    />
  );

  const actions = (
    <>
      <Button variant="cancel" type="button" onClick={handleCancel}>
        Cancelar
      </Button>

      <Button variant="finish" type="submit" form={FORM_ID} disabled={saving}>
        {saving ? "Guardando..." : "Guardar cambios"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Editar mi perfil"
      description="Actualiza tus datos personales, de contacto y tu contraseña."
      icon={UserPen}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout media={media}>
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

          <FormSection
            title="Acceso"
            description="Deja la contraseña vacía para conservar la actual. Si la cambias, deberás iniciar sesión de nuevo."
          >
            <Input
              label="Nueva contraseña (opcional)"
              name="userPassword"
              type="password"
              autoComplete="new-password"
              value={formData.userPassword}
              placeholder="Nueva contraseña"
              htmlFor="user-password"
              onChange={handleChange}
              error={errors.userPassword}
            />
          </FormSection>
        </FormLayout>
      </form>
    </FormPage>
  );
}
