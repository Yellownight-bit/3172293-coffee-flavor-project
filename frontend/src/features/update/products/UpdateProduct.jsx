// Página UpdateProduct (módulo Productos)
// Formulario para editar un platillo (requiere permiso update_product).
// - Dos paneles: imagen, disponibilidad y características a la izquierda; datos a la derecha.
// - Acciones en la cabecera (form="update-product-form").
// - Si no se puede cargar el producto, vuelve a la lista.
import { useState, useEffect } from "react";
import { UtensilsCrossed } from "lucide-react";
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
import { getCategorieTypes } from "@/services/selectCategorieTypes";
import {
  getAllProducts,
  updateProduct,
} from "@/features/products/services/productServices";
import { productUpdateSchema } from "../../users/schemas/productSchema";
import { useNavigate, useParams } from "react-router-dom";

const FORM_ID = "update-product-form";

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

export default function UpdateProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    productName: "",
    productId: "",
    productCategory: "",
    productPrice: "",
    productQuantity: "",
    productSupplierNames: "",
    productDescription: "",
    shippingDate: "",
    productImage: [],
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

  const [files, setFiles] = useState([]);
  const [supplierNames, setSupplierNames] = useState([]);
  const [categorieTypes, setCategorieTypes] = useState([]);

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

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const products = await getAllProducts();

        const foundProduct = products.find(
          (product) => Number(product.id) === Number(id)
        );

        if (!foundProduct) {
          await showUserErrorAlert({
            title: "Producto no encontrado",
            text: "No se encontró el producto que deseas actualizar.",
          });

          navigate("/dashboard/productList");
          return;
        }

        const currentImage = foundProduct.product_image || null;

        setFormData({
          productName: foundProduct.product_name || "",
          productId: foundProduct.product_code || "",
          productCategory: String(foundProduct.product_category ?? ""),
          productPrice: String(foundProduct.product_price ?? ""),
          productQuantity: String(foundProduct.product_quantity ?? ""),
          productSupplierNames: foundProduct.product_supplier_names || "",
          productDescription: foundProduct.product_description || "",
          shippingDate: foundProduct.shipping_date
            ? String(foundProduct.shipping_date).slice(0, 10)
            : "",
          productImage: currentImage ? [currentImage] : [],
          nuevo: Boolean(foundProduct.nuevo),
          incluido: Boolean(foundProduct.incluido),
          agotable: Boolean(foundProduct.agotable),
          oferta: Boolean(foundProduct.oferta),
          envio: Boolean(foundProduct.envio),
          activo: Boolean(foundProduct.activo),
          destacado: Boolean(foundProduct.destacado),
          importado: Boolean(foundProduct.importado),
          devoluciones: Boolean(foundProduct.devoluciones),
        });

        setFiles(currentImage ? [currentImage] : []);
      } catch (error) {
        console.error("Error al cargar el producto:", error);

        await showUserErrorAlert({
          title: "Error al cargar producto",
          text: "No fue posible obtener la información del producto.",
        });

        navigate("/dashboard/productList");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, navigate]);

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
      navigate("/dashboard/productList");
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

    const result = productUpdateSchema.safeParse(validationData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showUserErrorAlert({
        title: "Error al actualizar producto",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await updateProduct(id, {
        ...result.data,
        productImage: files,
      });

      await showSuccessAlert({
        title: "Producto actualizado correctamente",
        text: "La información del producto se actualizó correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/productList");
    } catch (error) {
      console.error("Error al actualizar producto:", error);

      await showUserErrorAlert({
        title: "Error al actualizar producto",
        text: error.message || "No fue posible actualizar el producto.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center p-6">
        <p className="rounded-xl bg-panel px-6 py-4 text-medium font-semibold text-text-primary shadow-md">
          Cargando información del producto...
        </p>
      </div>
    );
  }

  // Panel izquierdo: imagen
  const media = (
    <ImageDropzone
      label="Imagen del platillo"
      value={files}
      onChange={handleFileChange}
      error={errors.productImage}
    />
  );

  // Debajo de la imagen: disponibilidad y características
  const side = (
    <>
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

      <FormSection title="Características" description="Opcional. Marca las que apliquen.">
        <div className="grid grid-cols-1 gap-x-4 sm:col-span-2 sm:grid-cols-2">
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
      title="Actualizar platillo"
      icon={UtensilsCrossed}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout media={media} side={side}>
          <FormSection title="Información">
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
        </FormLayout>
      </form>
    </FormPage>
  );
}