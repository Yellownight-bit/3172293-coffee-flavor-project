// Página UpdateOrder (módulo Órdenes)

import { useState, useEffect } from "react";
import { ClipboardPen } from "lucide-react";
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
  getAllOrders,
  updateOrder,
} from "@/features/order/services/orderServices.js";
import OrderProductSelector from "@/features/order/components/OrderProductSelector";
import TableSelector from "@/features/order/components/TableSelector";
import { ORDER_STATUS } from "@/features/order/constants/orderStatus";
import { useNavigate, useParams } from "react-router-dom";
import {
  showSuccessAlert,
  showUserErrorAlert,
  showConfirmDiscardAlert,
  showConfirmRemoveProductAlert,
} from "@/shared/services/alertService";

const FORM_ID = "update-order-form";

export default function UpdateOrder() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [tables, setTables] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  // Unidades que esta orden ya descontó del stock (se pueden volver a usar al editar)
  const [reservedStock, setReservedStock] = useState({});

  // waiter solo se muestra: el responsable se asigna al crear y no cambia al editar
  const [formData, setFormData] = useState({
    tableNumber: "",
    waiter: "",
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
        setProducts(productOptions);
        setOrders(orderOptions);
      } catch (error) {
        console.error("Error al cargar opciones:", error);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);

        const orderList = await getAllOrders();

        const order = orderList.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!order) {
          await showUserErrorAlert({
            title: "Orden no encontrada",
            text: `No se encontró la orden con ID ${id}.`,
          });

          navigate("/dashboard/orderList");
          return;
        }

        if (order.status !== ORDER_STATUS.OPEN) {
          await showUserErrorAlert({
            title: "La orden ya no se puede editar",
            text: `Solo se editan órdenes abiertas. La orden #${order.id} está "${order.status}".`,
          });

          navigate(`/dashboard/orderRead/${order.id}`, { replace: true });
          return;
        }

        // Los platillos llegan como arreglo o como texto JSON
        let dishes = order.dishes;

        if (typeof dishes === "string") {
          dishes = JSON.parse(dishes);
        }

        dishes = Array.isArray(dishes) ? dishes : [];

        setReservedStock(
          order.stock_applied
            ? dishes.reduce((totals, dish) => {
                const key = String(dish.productId);
                totals[key] = (totals[key] || 0) + Number(dish.quantity || 0);
                return totals;
              }, {})
            : {}
        );

        setFormData({
          tableNumber: String(order.table_number ?? ""),
          waiter: String(order.waiter_id ?? ""),
          dishes: dishes.map((dish) => ({
            productId: String(dish.productId ?? ""),
            quantity: Number(dish.quantity ?? 1),
          })),
          observations: order.observations ?? "",
          status: order.status ?? "Abierta",
        });
      } catch (error) {
        console.error("Error al cargar la orden:", error);

        await showUserErrorAlert({
          title: "Error al cargar la orden",
          text: "No fue posible obtener la información de la orden.",
        });

        navigate("/dashboard/orderList");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, navigate]);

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

  // Disponible = stock actual + lo que esta orden ya tenía reservado
  const getAvailableStock = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId)
    );

    return (
      Number(product?.product_quantity ?? 0) +
      (reservedStock[String(productId)] || 0)
    );
  };

  const addProduct = (productId) => {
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
    const result = await showConfirmRemoveProductAlert({
      text: "El producto se eliminará de la orden que estás actualizando.",
    });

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
      title: "¿Deseas cancelar la actualización de la orden?",
      text: "Si realizas esta acción, se perderán los cambios que hayas realizado.",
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

    if (formData.dishes.length === 0) {
      newErrors.dishes = "Debe agregar al menos un producto";
    }

    const hasEmptyDish = formData.dishes.some(
      (dish) =>
        !dish.productId ||
        !Number.isInteger(Number(dish.quantity)) ||
        Number(dish.quantity) < 1
    );

    if (hasEmptyDish) {
      newErrors.dishes = "Seleccione un producto y una cantidad válida";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      await showUserErrorAlert({
        title: "Error al actualizar orden",
        text: "Hay campos vacíos o datos incorrectos. Por favor, verifica la información ingresada.",
      });

      return;
    }

    setErrors({});
    setSaving(true);

    try {
      // No se envía waiter: el backend mantiene el responsable original
      await updateOrder(id, {
        tableNumber: Number(formData.tableNumber),
        dishes: formData.dishes.map((dish) => ({
          productId: Number(dish.productId),
          quantity: Number(dish.quantity),
        })),
        observations: formData.observations,
      });

      await showSuccessAlert({
        title: "Orden actualizada correctamente",
        text: "Se actualizó la orden correctamente.",
        confirmButtonText: "Aceptar",
        timer: 3000,
      });

      navigate("/dashboard/orderList");
    } catch (error) {
      console.error("Error al actualizar orden:", error);

      await showUserErrorAlert({
        title: "Error al actualizar orden",
        text: error.message || "No fue posible actualizar la orden.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center p-6">
        <p className="rounded-xl bg-panel px-6 py-4 text-medium font-semibold text-text-primary shadow-md">
          Cargando información de la orden...
        </p>
      </div>
    );
  }

  const actions = (
    <>
      <Button variant="cancel" type="button" onClick={handleCancel}>
        Cancelar
      </Button>

      <Button variant="finish" type="submit" form={FORM_ID} disabled={saving}>
        {saving ? "Actualizando..." : "Actualizar orden"}
      </Button>
    </>
  );

  return (
    <FormPage
      title={`Actualizar orden #${id}`}
      icon={ClipboardPen}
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
            currentOrderId={id}
          />

          {/* Responsable y notas en una sola fila */}
          <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
            <div>
              <Select
                label="Mesero responsable"
                name="waiter"
                value={formData.waiter}
                htmlFor="waiter"
                options={users}
                disabled
                aria-describedby="waiter-help"
              />

              <p id="waiter-help" className="mt-1 text-small text-text-muted">
                El mesero responsable se asigna al crear la orden y no se puede cambiar.
              </p>
            </div>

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
    </FormPage>
  );
}