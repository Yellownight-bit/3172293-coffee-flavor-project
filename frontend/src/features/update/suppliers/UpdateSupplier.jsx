// Página UpdateSupplier (módulo Proveedores)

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
import { supplierUpdateSchema } from "../../users/schemas/supplierSchema";
import {
  getAllSuppliers,
  updateSupplier,
} from "../../suppliers/services/supplierServices.js";
import { useNavigate, useParams } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const FORM_ID = "update-supplier-form";

export default function UpdateSupplier() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  useEffect(() => {
    const loadSupplier = async () => {
      try {
        const suppliers = await getAllSuppliers();

        const supplier = suppliers.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!supplier) {
          await showUserErrorAlert({
            title: "Proveedor no encontrado",
            text: "No se encontró el proveedor solicitado.",
          });

          navigate("/dashboard/supplierList");
          return;
        }

        // Los productos llegan como arreglo o como texto JSON
        let suppliedProducts = supplier.supplied_products || [];

        if (typeof suppliedProducts === "string") {
          try {
            suppliedProducts = JSON.parse(suppliedProducts);
          } catch {
            suppliedProducts = [];
          }
        }

        if (!Array.isArray(suppliedProducts)) {
          suppliedProducts = [];
        }

        suppliedProducts = suppliedProducts.map(String);

        const currentImage = supplier.supplier_image || null;

        setFormData({
          supplierName: supplier.supplier_name || "",
          supplierEmail: supplier.supplier_email || "",
          confirmSupplierEmail: supplier.supplier_email || "",
          supplierPhone: supplier.supplier_phone || "",
          supplierDocumentType: supplier.supplier_document_type || "",
          supplierDocumentNumber: supplier.supplier_document_number || "",
          supplierAddress: supplier.supplier_address || "",
          suppliedProducts,
          observations: supplier.observations || "",
          supplierImage: currentImage ? [currentImage] : [],
          isActive: supplier.is_active ?? true,
        });

        setFiles(currentImage ? [currentImage] : []);
      } catch (error) {
        console.error("Error al consultar proveedor:", error);

        await showUserErrorAlert({
          title: "Error al cargar proveedor",
          text: "No fue posible obtener la información del proveedor.",
        });

        navigate("/dashboard/supplierList");
      } finally {
        setLoading(false);
      }
    };

    loadSupplier();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "suppliedProducts") {
      setFormData((prev) => ({
        ...prev,
        suppliedProducts: checked
          ? [...prev.suppliedProducts, String(value)]
          : prev.suppliedProducts.filter((item) => item !== String(value)),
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

  const handleFileChange = (newFiles) => {
    setFiles(newFiles);

    setFormData((prev) => ({
      ...prev,
      supplierImage: newFiles,
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar la actualización?",
      text: "Si realizas esta acción, se perderán los cambios que hayas realizado.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/supplierList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const validationData = {
      ...formData,
      supplierImage: formData.supplierImage.filter(
        (item) => typeof File !== "undefined" && item instanceof File
      ),
    };

    if (validationData.supplierImage.length === 0) {
      delete validationData.supplierImage;
    }

    const result = supplierUpdateSchema.safeParse(validationData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al actualizar proveedor",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await updateSupplier(id, {
        supplierName: formData.supplierName,
        supplierEmail: formData.supplierEmail,
        confirmSupplierEmail: formData.confirmSupplierEmail,
        supplierPhone: formData.supplierPhone,
        supplierDocumentType: formData.supplierDocumentType,
        supplierDocumentNumber: formData.supplierDocumentNumber,
        supplierAddress: formData.supplierAddress,
        suppliedProducts: formData.suppliedProducts,
        observations: formData.observations,
        isActive: formData.isActive,
        supplierImage: files,
      });

      await showSuccessAlert({
        title: "Proveedor actualizado correctamente",
        text: "La información del proveedor se actualizó correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/supplierList");
    } catch (error) {
      console.error("Error al actualizar proveedor:", error);

      await showUserErrorAlert({
        title: "Error al actualizar proveedor",
        text: error.message || "No fue posible actualizar el proveedor.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center p-6">
        <p className="rounded-xl bg-panel px-6 py-4 text-medium font-semibold text-text-primary shadow-md">
          Cargando información del proveedor...
        </p>
      </div>
    );
  }

  // Panel izquierdo: logo o foto
  const media = (
    <ImageDropzone
      label="Logo del proveedor"
      value={files}
      onChange={handleFileChange}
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
        {saving ? "Actualizando..." : "Actualizar"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Actualizar proveedor"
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