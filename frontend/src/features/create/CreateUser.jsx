// Página CreateUser (módulo Usuarios)

import { useState, useEffect } from "react";
import { UserPlus } from "lucide-react";
import {
  Input,
  Select,
  Checkbox,
  Button,
  ImageDropzone,
  StatusSwitch,
  FormPage,
  FormLayout,
  FormSection,
} from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { userSchema } from "../users/schemas/userSchema";
import { useNavigate } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";
import { createUser } from "@/features/users/services/userServices";

const FORM_ID = "create-user-form";

const DATA_POLICY_URL =
  "https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0013_2019.htm";

const ROLE_OPTIONS = [
  { value: "administrador", label: "Administrador" },
  { value: "cajero", label: "Cajero" },
  { value: "mesero", label: "Mesero" },
  { value: "cocinero", label: "Cocinero" },
  { value: "invitado", label: "Invitado" },
];

const POLICY_LINK =
  "inline-flex min-h-12 items-center self-start rounded-sm text-medium font-medium text-brand underline underline-offset-2 transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

export default function CreateUser() {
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

  const handleStatusChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      isActive: value,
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
        title: "Error al crear usuario",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await createUser({
        ...result.data,
        userImage: files,
        acceptedDataPolicy: result.data.acceptedDataPolicy,
      });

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

  // Panel izquierdo: foto
  const media = (
    <ImageDropzone
      label="Foto de perfil"
      value={files}
      onChange={handleFileChange}
      error={errors.userImage}
    />
  );

  // Debajo de la foto: lo que administra la cuenta
  const side = (
    <>
      <Select
        label="Rol del usuario"
        name="rol"
        value={formData.rol}
        htmlFor="rol"
        onChange={handleChange}
        options={ROLE_OPTIONS}
        error={errors.rol}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-small text-text-secondary">Estado</p>
          <p className="text-medium font-medium text-text-primary">
            {formData.isActive ? "Usuario activo" : "Usuario inactivo"}
          </p>
        </div>

        <StatusSwitch
          checked={formData.isActive}
          onChange={handleStatusChange}
          label="Usuario activo"
          confirmOnDeactivate={false}
        />
      </div>
    </>
  );

  const actions = (
    <>
      <Button variant="cancel" type="button" onClick={handleCancel}>
        Cancelar
      </Button>

      <Button variant="finish" type="submit" form={FORM_ID} disabled={saving}>
        {saving ? "Guardando..." : "Finalizar"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Registrar usuario"
      icon={UserPlus}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout media={media} side={side}>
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
              placeholder="Escribe la contraseña"
              htmlFor="user-password"
              onChange={handleChange}
              error={errors.userPassword}
            />
          </FormSection>

          {/* Política de datos */}
          <div className="flex flex-col gap-1 border-t border-border-soft pt-5">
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
        </FormLayout>
      </form>
    </FormPage>
  );
}