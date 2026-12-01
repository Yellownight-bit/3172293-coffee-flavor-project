// Página CreateSupplier (módulo Proveedores)

import { useState, useEffect } from "react";
import { Truck } from "lucide-react";
import {
  Input,
  Textarea,
  Select,
  Button,
  CheckboxGroup,
  ImageDropzone,
  StatusSwitch,
  FormPage,
  FormLayout,
  FormSection,
} from "@/shared";
import { getSupplierDocumentTypes } from "@/services/selectSupplierService";
import { getSupplierProducts } from "@/services/selectProductService";
import { supplierSchema } from "../users/schemas/supplierSchema";
import { createSupplier } from "@/features/suppliers/services/supplierServices";
import { useNavigate } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const FORM_ID = "create-supplier-form";

export default function CreateSupplier() {
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    supplierName: "",
    supplierEmail: "",
    confirmSupplierEmail: "",
    supplierPhone: "",
    supplierDocumentType: "",
    supplierDocumentNumber: "",
    supplierAddress: "",
    suppliedProducts: [],
    observations: "",
    supplierImage: [],
    isActive: true,
  });

  const [files, setFiles] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [types, availableProducts] = await Promise.all([
          getSupplierDocumentTypes(),
          getSupplierProducts(),
        ]);

        setDocumentTypes(types);
        setProducts(availableProducts);
      } catch (error) {
        console.error("Error al cargar opciones:", error);
      }
    };

    loadOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "suppliedProducts") {
      setFormData((prev) => ({
        ...prev,
        suppliedProducts: checked
          ? [...prev.suppliedProducts, value]
          : prev.suppliedProducts.filter((item) => item !== value),
      }));

      return;
    }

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

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar el registro del proveedor?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/supplierList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const result = supplierSchema.safeParse({
      ...formData,
      supplierImage: files,
    });

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al crear proveedor",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await createSupplier({
        ...result.data,
        supplierImage: files,
      });

      await showSuccessAlert({
        title: "Proveedor creado correctamente",
        text: "El proveedor se registró correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/supplierList");
    } catch (error) {
      console.error("Error al crear el proveedor:", error);

      await showUserErrorAlert({
        title: "Error al crear proveedor",
        text: error.message || "No fue posible registrar el proveedor.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Panel izquierdo: logo o foto
  const media = (
    <ImageDropzone
      label="Logo del proveedor"
      value={files}
      onChange={setFiles}
      error={errors.supplierImage}
    />
  );

  // Debajo del logo: estado y productos que suministra
  const side = (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-small text-text-secondary">Estado</p>
          <p className="text-medium font-medium text-text-primary">
            {formData.isActive ? "Proveedor activo" : "Proveedor inactivo"}
          </p>
        </div>

        <StatusSwitch
          checked={formData.isActive}
          onChange={handleStatusChange}
          label="Proveedor activo"
          confirmOnDeactivate={false}
        />
      </div>

      <CheckboxGroup
        label="Productos que suministra"
        name="suppliedProducts"
        options={products}
        value={formData.suppliedProducts}
        onChange={handleChange}
        error={errors.suppliedProducts}
      />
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
      title="Registrar proveedor"
      icon={Truck}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout media={media} side={side}>
          <FormSection title="Empresa">
            <Input
              className="sm:col-span-2"
              label="Nombre de la empresa"
              name="supplierName"
              type="text"
              autoComplete="organization"
              value={formData.supplierName}
              placeholder="Nombre de la empresa"
              htmlFor="supplier-name"
              onChange={handleChange}
              error={errors.supplierName}
            />

            <Select
              label="Tipo de documento"
              name="supplierDocumentType"
              value={formData.supplierDocumentType}
              htmlFor="supplierDocumentType"
              onChange={handleChange}
              options={documentTypes}
              error={errors.supplierDocumentType}
            />

            <Input
              label="Número de documento"
              name="supplierDocumentNumber"
              type="text"
              autoComplete="off"
              value={formData.supplierDocumentNumber}
              placeholder="Número de documento"
              htmlFor="supplier-document-number"
              onChange={handleChange}
              error={errors.supplierDocumentNumber}
            />
          </FormSection>

          <FormSection title="Contacto">
            <Input
              label="Correo electrónico"
              name="supplierEmail"
              type="email"
              autoComplete="email"
              value={formData.supplierEmail}
              placeholder="Correo de la empresa"
              htmlFor="supplier-email"
              onChange={handleChange}
              error={errors.supplierEmail}
            />

            <Input
              label="Confirmar correo electrónico"
              name="confirmSupplierEmail"
              type="email"
              autoComplete="off"
              value={formData.confirmSupplierEmail}
              placeholder="Confirmar correo electrónico"
              htmlFor="confirm-supplier-email"
              onChange={handleChange}
              error={errors.confirmSupplierEmail}
            />

            <Input
              label="Número de contacto"
              name="supplierPhone"
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              value={formData.supplierPhone}
              placeholder="10 dígitos"
              htmlFor="supplier-phone"
              onChange={handleChange}
              error={errors.supplierPhone}
            />

            <Input
              label="Dirección"
              name="supplierAddress"
              type="text"
              autoComplete="street-address"
              value={formData.supplierAddress}
              placeholder="Dirección"
              htmlFor="supplier-address"
              onChange={handleChange}
              error={errors.supplierAddress}
            />
          </FormSection>

          <FormSection title="Observaciones" description="Opcional.">
            <Textarea
              className="sm:col-span-2"
              label="Observaciones del proveedor"
              name="observations"
              maxLength={500}
              value={formData.observations}
              placeholder="Escribe observaciones del proveedor..."
              htmlFor="observations"
              onChange={handleChange}
              error={errors.observations}
            />
          </FormSection>
        </FormLayout>
      </form>
    </FormPage>
  );
}