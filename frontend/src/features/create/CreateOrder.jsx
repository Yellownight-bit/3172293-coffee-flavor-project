// Página CreateOrder (módulo Órdenes)

import { useState, useEffect } from "react";
import { ClipboardPlus } from "lucide-react";
import {
  Select,
  Textarea,
  Button,
  FormPage,
  FormLayout,
} from "@/shared";
import { getOrderTables } from "@/services/selectOrderService";
import { getOrderUsers } from "@/services/selectUserService";
import { getOrderProducts } from "@/services/selectOrderProductService";
import {
  createOrder,
  getAllOrders,
} from "@/features/order/services/orderServices";
import OrderProductSelector from "@/features/order/components/OrderProductSelector";
import TableSelector from "@/features/order/components/TableSelector";
import TableManagerModal from "@/features/tables/components/TableManagerModal";
import { useNavigate } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
  showConfirmRemoveProductAlert,
} from "@/shared/services/alertService";

const FORM_ID = "create-order-form";

const isActiveProduct = (product) =>
  product.activo === true || product.activo === "true";

const getAuthenticatedUser = () => {
  try {
    const token = sessionStorage.getItem("token");

    if (!token) return null;

    const payload = token.split(".")[1];

    const decoded = JSON.parse(
      atob(
        payload
          .replace(/-/g, "+")
          .replace(/_/g, "/")
          .padEnd(Math.ceil(payload.length / 4) * 4, "=")
      )
    );

    return {
      id: decoded.id,
      rol: decoded.rol?.toLowerCase().trim(),
    };
  } catch (error) {
    console.error("Error obteniendo el usuario autenticado:", error);
    return null;
  }
};

export default function CreateOrder() {
  const navigate = useNavigate();

  const [currentUser] = useState(getAuthenticatedUser);

  const isWaiter = currentUser?.rol === "mesero";
  const isAdmin = currentUser?.rol === "administrador";

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [tables, setTables] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [managingTables, setManagingTables] = useState(false);

  const [formData, setFormData] = useState({
    tableNumber: "",
    waiter: isWaiter ? String(currentUser.id) : "",
    dishes: [],
    observations: "",
    status: "Abierta",
  });

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [tableOptions, userOptions, productOptions, orderOptions] =
          await Promise.all([
            getOrderTables(),
            getOrderUsers(),
            getOrderProducts(),
            getAllOrders(),
          ]);

        setTables(tableOptions);
        setUsers(userOptions);
        setProducts(productOptions.filter(isActiveProduct));
        setOrders(orderOptions);
      } catch (error) {
        console.error("Error al cargar opciones:", error);
      }
    };

    loadOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Al cerrar la administración de mesas se recarga el plano
  const handleCloseTableManager = async () => {
    setManagingTables(false);

    try {
      const tableOptions = await getOrderTables();

      setTables(tableOptions);
      setFormData((prev) =>
        tableOptions.some((table) => String(table.value) === prev.tableNumber)
          ? prev
          : { ...prev, tableNumber: "" }
      );
    } catch (error) {
      console.error("Error al cargar las mesas:", error);
    }
  };

  const handleTableChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      tableNumber: value,
    }));

    setErrors((prev) => ({
      ...prev,
      tableNumber: "",
    }));
  };

  // Unidades disponibles de un producto según su stock
  const getAvailableStock = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId)
    );

    return Number(product?.product_quantity ?? 0);
  };

  const addProduct = (productId) => {
    const selectedProduct = products.find(
      (product) => String(product.id) === String(productId)
    );

    if (!selectedProduct || !isActiveProduct(selectedProduct)) {
      return;
    }

    setFormData((prev) => {
      const existingDish = prev.dishes.find(
        (dish) => String(dish.productId) === String(productId)
      );

      const currentQuantity = existingDish ? Number(existingDish.quantity) : 0;

      if (currentQuantity >= getAvailableStock(productId)) {
        return prev;
      }

      if (existingDish) {
        return {
          ...prev,
          dishes: prev.dishes.map((dish) =>
            String(dish.productId) === String(productId)
              ? { ...dish, quantity: Number(dish.quantity) + 1 }
              : dish
          ),
        };
      }

      return {
        ...prev,
        dishes: [
          ...prev.dishes,
          {
            productId: String(productId),
            quantity: 1,
          },
        ],
      };
    });

    setErrors((prev) => ({
      ...prev,
      dishes: "",
    }));
  };

  const changeProductQuantity = (productId, quantity) => {
    if (quantity < 1 || quantity > getAvailableStock(productId)) return;

    setFormData((prev) => ({
      ...prev,
      dishes: prev.dishes.map((dish) =>
        String(dish.productId) === String(productId)
          ? { ...dish, quantity }
          : dish
      ),
    }));
  };

  const removeProduct = async (productId) => {
    const result = await showConfirmRemoveProductAlert();

    if (!result.isConfirmed) return;

    setFormData((prev) => ({
      ...prev,
      dishes: prev.dishes.filter(
        (dish) => String(dish.productId) !== String(productId)
      ),
    }));
  };

  // Una sola confirmación para "Atrás" y "Cancelar"
  const handleCancel = async () => {
    const result = await showConfirmDiscardAlert({
      title: "¿Deseas cancelar la creación de la orden?",
      text: "Si realizas esta acción, no se guardarán los datos ingresados.",
    });

    if (result.isConfirmed) {
      navigate("/dashboard/orderList");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const newErrors = {};

    if (!formData.tableNumber) {
      newErrors.tableNumber = "Seleccione una mesa";
    }

    if (!formData.waiter) {
      newErrors.waiter = "Seleccione un mesero";
    }

    if (formData.dishes.length === 0) {
      newErrors.dishes = "Debe agregar al menos un producto";
    }

    const hasEmptyDish = formData.dishes.some(
      (dish) =>
        !dish.productId ||
        !dish.quantity ||
        Number(dish.quantity) < 1
    );

    if (hasEmptyDish) {
      newErrors.dishes = "Seleccione un producto y una cantidad válida";
    }

    const hasUnavailableProduct = formData.dishes.some((dish) => {
      const product = products.find(
        (item) => String(item.id) === String(dish.productId)
      );

      return !product || !isActiveProduct(product);
    });

    if (hasUnavailableProduct) {
      newErrors.dishes =
        "Uno o más productos ya no están disponibles. Verifique los productos seleccionados.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      await showUserErrorAlert({
        title: "Error al crear orden",
        text: "Hay campos vacíos, productos no disponibles o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await createOrder({
        ...formData,
        tableNumber: Number(formData.tableNumber),
        waiter: isWaiter ? Number(currentUser.id) : Number(formData.waiter),
        dishes: formData.dishes.map((dish) => ({
          productId: Number(dish.productId),
          quantity: Number(dish.quantity),
        })),
      });

      await showSuccessAlert({
        title: "Orden creada correctamente",
        text: "La orden se registró correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/orderList");
    } catch (error) {
      console.error("Error al crear orden:", error);

      await showUserErrorAlert({
        title: "Error al crear orden",
        text: error.message || "No fue posible registrar la orden.",
      });
    } finally {
      setSaving(false);
    }
  };

  const actions = (
    <>
      <Button variant="cancel" type="button" onClick={handleCancel}>
        Cancelar
      </Button>

      <Button variant="finish" type="submit" form={FORM_ID} disabled={saving}>
        {saving ? "Creando..." : "Crear orden"}
      </Button>
    </>
  );

  return (
    <FormPage
      title="Crear orden"
      icon={ClipboardPlus}
      onBack={handleCancel}
      actions={actions}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <FormLayout>
          {/* Mesa */}
          <TableSelector
            tables={tables}
            orders={orders}
            users={users}
            value={formData.tableNumber}
            onChange={handleTableChange}
            error={errors.tableNumber}
            onManage={isAdmin ? () => setManagingTables(true) : undefined}
          />

          {/* Responsable y notas en una sola fila */}
          <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
            <Select
              label="Mesero responsable"
              name="waiter"
              value={formData.waiter}
              htmlFor="waiter"
              onChange={handleChange}
              options={users}
              error={errors.waiter}
              disabled={isWaiter}
            />

            <Textarea
              label="Observaciones especiales (opcional)"
              name="observations"
              rows={2}
              maxLength={500}
              value={formData.observations}
              placeholder="Ej. sin cebolla, término medio..."
              htmlFor="observations"
              onChange={handleChange}
            />
          </div>

          {/* Platillos */}
          <div className="space-y-3 border-t border-border-soft pt-6">
            <OrderProductSelector
              products={products}
              dishes={formData.dishes}
              onAddProduct={addProduct}
              onQuantityChange={changeProductQuantity}
              getAvailableStock={getAvailableStock}
              onRemoveProduct={removeProduct}
            />

            {errors.dishes && (
              <p role="alert" className="text-small text-error">
                {errors.dishes}
              </p>
            )}
          </div>
        </FormLayout>
      </form>

      {managingTables && (
        <TableManagerModal onClose={handleCloseTableManager} />
      )}
    </FormPage>
  );
}