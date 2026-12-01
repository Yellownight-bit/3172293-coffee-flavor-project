// Página CreateProduct (módulo Productos)

import { useState, useEffect } from "react";
import { UtensilsCrossed } from "lucide-react";
import {
  Input,
  Textarea,
  Select,
  Checkbox,
  Button,
  FileInput,
  StatusSwitch,
  FormPage,
  FormLayout,
  FormSection,
  FormActions,
} from "@/shared";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";
import { getSupplierNames } from "@/services/selectService";
import { getCategorieTypes } from "@/services/selectCategorieTypes";
import { productSchema } from "../users/schemas/productSchema";
import { createProduct } from "@/features/products/services/productServices";
import { useNavigate } from "react-router-dom";

// Características opcionales del platillo (el campo "activo" va aparte, en el switch)
const FEATURE_OPTIONS = [
  { name: "nuevo", label: "Nueva comida" },
  { name: "incluido", label: "Bebida incluida" },
  { name: "agotable", label: "Agotable" },
  { name: "oferta", label: "En oferta" },
  { name: "envio", label: "Requiere envío a domicilio" },
  { name: "destacado", label: "Comida destacada" },
  { name: "importado", label: "Producto importado" },
  { name: "devoluciones", label: "Permitir reembolsos" },
];

export default function CreateProduct() {
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    productName: "",
    productCategory: "",
    productPrice: "",
    productDescription: "",
    productId: "",
    productSupplierNames: "",
    productQuantity: "",
    shippingDate: "",
    nuevo: false,
    incluido: false,
    agotable: false,
    oferta: false,
    envio: false,
    activo: true,
    destacado: false,
    importado: false,
    devoluciones: false,
  });

  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [supplierNames, setSupplierNames] = useState([]);
  const [categorieTypes, setCategorieTypes] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [suppliers, categories] = await Promise.all([
          getSupplierNames(),
          getCategorieTypes(),
        ]);

        setSupplierNames(suppliers);
        setCategorieTypes(categories);
      } catch (error) {
        console.error("Error al cargar las opciones:", error);
      }
    };

    loadOptions();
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
      activo: value,
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar el registro del producto?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/productList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const result = productSchema.safeParse({
      ...formData,
      productImage: files,
    });

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al crear producto",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await createProduct({
        ...result.data,
        productImage: files,
      });

      await showSuccessAlert({
        title: "Producto creado correctamente",
        text: "El producto se registró correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/productList");
    } catch (error) {
      console.error("Error al crear producto:", error);

      await showUserErrorAlert({
        title: "Error al crear producto",
        text: error.message || "No fue posible registrar el producto.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Columna lateral: lo que identifica al platillo y su disponibilidad
  const aside = (
    <>
      <div className="flex flex-col items-center gap-2">
        <p className="text-small text-text-secondary">Foto del platillo</p>
        <FileInput
          value={files}
          onChange={setFiles}
          multiple={false}
          accept="image/*"
        />
      </div>

      <Input
        label="Código de la comida"
        name="productId"
        type="text"
        autoComplete="off"
        value={formData.productId}
        placeholder="Ej. Comida-001"
        htmlFor="productId"
        onChange={handleChange}
        error={errors.productId}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-small text-text-secondary">Estado</p>
          <p className="text-medium font-medium text-text-primary">
            {formData.activo ? "Producto disponible" : "No disponible"}
          </p>
        </div>

        <StatusSwitch
          checked={formData.activo}
          onChange={handleStatusChange}
          label="Producto disponible"
          confirmOnDeactivate={false}
        />
      </div>
    </>
  );

  return (
    <FormPage title="Agregar platillo" icon={UtensilsCrossed} onBack={handleCancel}>
      <form onSubmit={handleSubmit} className="space-y-8">
        <FormLayout aside={aside}>
          <FormSection title="Información del platillo">
            <Input
              className="sm:col-span-2"
              label="Nombre del platillo"
              name="productName"
              type="text"
              autoComplete="off"
              value={formData.productName}
              placeholder="Ej. Torta de chocolate, pizza"
              htmlFor="productName"
              onChange={handleChange}
              error={errors.productName}
            />

            <Select
              label="Categoría"
              name="productCategory"
              value={formData.productCategory}
              htmlFor="productCategory"
              onChange={handleChange}
              options={categorieTypes}
              error={errors.productCategory}
            />

            <Input
              label="Precio"
              name="productPrice"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={formData.productPrice}
              placeholder="0"
              htmlFor="productPrice"
              onChange={handleChange}
              error={errors.productPrice}
            />

            <Textarea
              className="sm:col-span-2"
              label="Descripción"
              name="productDescription"
              maxLength={300}
              value={formData.productDescription}
              placeholder="Describe las características de la comida"
              htmlFor="productDescription"
              onChange={handleChange}
              error={errors.productDescription}
            />
          </FormSection>

          <FormSection title="Inventario">
            <Input
              label="Cantidad en stock"
              name="productQuantity"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={formData.productQuantity}
              placeholder="0"
              htmlFor="productQuantity"
              onChange={handleChange}
              error={errors.productQuantity}
            />

            <Select
              label="Proveedor"
              name="productSupplierNames"
              value={formData.productSupplierNames}
              htmlFor="productSupplierNames"
              onChange={handleChange}
              options={supplierNames}
              error={errors.productSupplierNames}
            />

            <Input
              label="Fecha de envío"
              name="shippingDate"
              type="date"
              value={formData.shippingDate}
              htmlFor="shippingDate"
              onChange={handleChange}
              error={errors.shippingDate}
            />
          </FormSection>

          <FormSection title="Características" description="Opcional. Marca las que apliquen.">
            <div className="grid grid-cols-1 gap-x-6 sm:col-span-2 sm:grid-cols-2">
              {FEATURE_OPTIONS.map((feature) => (
                <Checkbox
                  key={feature.name}
                  id={feature.name}
                  name={feature.name}
                  label={feature.label}
                  checked={formData[feature.name]}
                  onChange={handleChange}
                />
              ))}
            </div>
          </FormSection>
        </FormLayout>

        <FormActions>
          <Button variant="cancel" type="button" onClick={handleCancel}>
            Cancelar
          </Button>

          <Button variant="finish" type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </FormActions>
      </form>
    </FormPage>
  );
}