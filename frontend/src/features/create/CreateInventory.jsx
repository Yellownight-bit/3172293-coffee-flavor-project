// Página CreateInventory (módulo Inventario)

import { useState, useEffect } from "react";
import { PackagePlus } from "lucide-react";
import {
  Input,
  Textarea,
  Select,
  Checkbox,
  Button,
  ImageDropzone,
  StatusSwitch,
  FormPage,
  FormLayout,
  FormSection,
} from "@/shared";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";
import { getSupplierNames } from "@/services/selectService";
import { getAllProducts } from "@/features/products/services/productServices";
import { inventorySchema } from "../users/schemas/inventorySchema";
import { createInventory } from "@/features/inventory/services/inventoryServices";
import { useNavigate } from "react-router-dom";

const FORM_ID = "create-inventory-form";

const toProductOptions = (products) =>
  products
    .filter((product) => product.activo !== false)
    .map((product) => ({
      value: product.id,
      label: `${product.product_name} (${product.product_code})`,
      name: product.product_name,
    }));

export default function CreateInventory() {
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    productName: "",
    productId: "",
    productQuantity: "",
    productSupplierNames: "",
    productSupplierNit: "",
    productDescription: "",
    productPrice: "",
    productEntryDate: "",
    productImage: [],
    isStaff: false,
    isActive: true,
  });

  const [files, setFiles] = useState([]);
  const [supplierNames, setSupplierNames] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    getSupplierNames()
      .then(setSupplierNames)
      .catch((error) => {
        console.error("Error al cargar proveedores:", error);
      });

    getAllProducts()
      .then((products) => setProductOptions(toProductOptions(products)))
      .catch((error) => {
        console.error("Error al cargar productos:", error);
      });
  }, []);

  const findOption = (options, value) =>
    options.find((option) => String(option.value) === String(value));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    const relatedFields = {};

    if (name === "productSupplierNames") {
      relatedFields.productSupplierNit =
        findOption(supplierNames, value)?.document || "";
    }

    if (name === "productId") {
      relatedFields.productName = findOption(productOptions, value)?.name || "";
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...relatedFields,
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
      productImage: newFiles,
    }));
  };

  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar el registro de la entrada?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/inventoryList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const result = inventorySchema.safeParse({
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
        title: "Error al registrar la entrada",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await createInventory({
        ...result.data,
        productImage: files,
      });

      await showSuccessAlert({
        title: "Entrada registrada",
        text: "La entrada se registró correctamente en el inventario.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/inventoryList");
    } catch (error) {
      console.error("Error al registrar la entrada:", error);

      await showUserErrorAlert({
        title: "Error al registrar la entrada",
        text: error.message || "No fue posible registrar la entrada en el inventario.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Panel izquierdo: imagen
  const media = (
    <ImageDropzone
      label="Imagen del producto"
      value={files}
      onChange={handleFileChange}
      error={errors.productImage}
    />
  );

  // Debajo de la imagen: estado en el inventario
  const side = (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-small text-text-secondary">Estado en el inventario</p>
          <p className="text-medium font-medium text-text-primary">
            {formData.isActive ? "Disponible" : "No disponible"}
          </p>
        </div>

        <StatusSwitch
          checked={formData.isActive}
          onChange={handleStatusChange}
          label="Disponible en el inventario"
          confirmOnDeactivate={false}
        />
      </div>

      <Checkbox
        id="isStaff"
        name="isStaff"
        label="Producto agotado"
        checked={formData.isStaff}
        onChange={handleChange}
      />
    </>
  );

  const actions = (
    <>
      <Button variant="cancel" type="button" onClick={handleCancel}>
        Cancelar
      </Button>

      <Button variant="finish" type="submit" form={FORM_ID} disabled={saving}>
        {saving ? "Registrando..." : "Registrar"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Registrar entrada"
      description="Ingreso de productos al inventario."
      icon={PackagePlus}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout media={media} side={side}>
          <FormSection title="Producto">
            <Select
              className="sm:col-span-2"
              label="Producto"
              name="productId"
              value={formData.productId}
              htmlFor="productId"
              onChange={handleChange}
              options={productOptions}
              placeholder="Seleccione un producto"
              error={errors.productId || errors.productName}
            />

            <Textarea
              className="sm:col-span-2"
              label="Descripción del producto"
              name="productDescription"
              maxLength={200}
              value={formData.productDescription}
              placeholder="Descripción del producto"
              htmlFor="productDescription"
              onChange={handleChange}
              error={errors.productDescription}
            />
          </FormSection>

          <FormSection title="Proveedor">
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
              label="NIT del proveedor"
              name="productSupplierNit"
              type="text"
              autoComplete="off"
              value={formData.productSupplierNit}
              placeholder="Se completa al elegir el proveedor"
              htmlFor="productSupplierNit"
              readOnly
              error={errors.productSupplierNit}
            />
          </FormSection>

          <FormSection title="Entrada">
            <Input
              label="Cantidad"
              name="productQuantity"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={formData.productQuantity}
              placeholder="0"
              htmlFor="productQuantity"
              onChange={handleChange}
              error={errors.productQuantity}
            />

            <Input
              label="Costo total"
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

            <Input
              label="Fecha de ingreso"
              name="productEntryDate"
              type="date"
              value={formData.productEntryDate}
              htmlFor="productEntryDate"
              onChange={handleChange}
              error={errors.productEntryDate}
            />
          </FormSection>
        </FormLayout>
      </form>
    </FormPage>
  );
}