// Página UpdateInventory (módulo Inventario)

import { useState, useEffect } from "react";
import { PackageOpen } from "lucide-react";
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
import { getSupplierNames } from "@/services/selectService";
import { getAllProducts } from "@/features/products/services/productServices";
import { inventoryUpdateSchema } from "../../users/schemas/inventorySchema";
import {
  getAllInventory,
  updateInventory,
} from "@/features/inventory/services/inventoryServices.js";
import { useNavigate, useParams } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
} from "@/shared/services/alertService";

const FORM_ID = "update-inventory-form";

const toProductOptions = (products) =>
  products
    .filter((product) => product.activo !== false)
    .map((product) => ({
      value: product.id,
      label: `${product.product_name} (${product.product_code})`,
      name: product.product_name,
    }));

export default function UpdateInventory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  useEffect(() => {
    const loadInventory = async () => {
      try {
        const inventoryList = await getAllInventory();

        const inventory = inventoryList.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!inventory) {
          await showUserErrorAlert({
            title: "Registro no encontrado",
            text: "No se encontró el registro de inventario solicitado.",
          });

          navigate("/dashboard/inventoryList");
          return;
        }

        const currentImage = inventory.product_image || null;

        setFormData({
          productName: inventory.product_name || "",
          productId: String(inventory.product_id ?? ""),
          productQuantity: String(inventory.product_quantity ?? ""),
          productSupplierNames: inventory.product_supplier_names || "",
          productSupplierNit: inventory.product_supplier_nit || "",
          productDescription: inventory.product_description || "",
          productPrice: String(inventory.product_price ?? ""),
          productEntryDate: inventory.product_entry_date
            ? String(inventory.product_entry_date).slice(0, 10)
            : "",
          productImage: currentImage ? [currentImage] : [],
          isStaff: Boolean(inventory.is_staff),
          isActive: Boolean(inventory.is_active),
        });

        setFiles(currentImage ? [currentImage] : []);
      } catch (error) {
        console.error("Error al cargar inventario:", error);

        await showUserErrorAlert({
          title: "Error al cargar inventario",
          text: "No fue posible obtener la información del registro.",
        });

        navigate("/dashboard/inventoryList");
      } finally {
        setLoading(false);
      }
    };

    loadInventory();
  }, [id, navigate]);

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
      title: "¿Deseas cancelar la actualización?",
      text: "Si realizas esta acción, se perderán los cambios que hayas realizado.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/inventoryList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const validationData = {
      ...formData,
      productImage: formData.productImage.filter(
        (item) => typeof File !== "undefined" && item instanceof File
      ),
    };

    if (validationData.productImage.length === 0) {
      delete validationData.productImage;
    }

    const result = inventoryUpdateSchema.safeParse(validationData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al actualizar la entrada",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await updateInventory(id, {
        ...result.data,
        productImage: files,
      });

      await showSuccessAlert({
        title: "Entrada actualizada",
        text: "La información de la entrada se actualizó correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/inventoryList");
    } catch (error) {
      console.error("Error al actualizar inventario:", error);

      await showUserErrorAlert({
        title: "Error al actualizar la entrada",
        text: error.message || "No fue posible actualizar el inventario.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center p-6">
        <p className="rounded-xl bg-panel px-6 py-4 text-medium font-semibold text-text-primary shadow-md">
          Cargando información del inventario...
        </p>
      </div>
    );
  }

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
        {saving ? "Actualizando..." : "Actualizar"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Actualizar entrada"
      description="Edita los datos de la entrada al inventario."
      icon={PackageOpen}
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