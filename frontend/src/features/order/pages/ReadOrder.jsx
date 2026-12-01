

import { useEffect, useState } from "react";
import { Button, Select } from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAllOrders,
    updateOrderStatus,
} from "../services/orderServices.js";
import { checkUserPermission } from "@/features/access/services/permissionService";
import {
    showConfirmStatusAlert,
    showSuccessAlert,
    showUserErrorAlert,
} from "@/shared/services/alertService";

const formatPrice = (value) => {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
    }).format(Number(value));
};

const STATUS_OPTIONS = [
    { value: "Abierta", label: "Abierta" },
    { value: "Pagada", label: "Pagada" },
];

export default function ReadOrder() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canUpdateOrder, setCanUpdateOrder] = useState(false);
    const [newStatus, setNewStatus] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        const loadOrder = async () => {
            try {
                setLoading(true);

                const orders = await getAllOrders();

                const orderData = orders.find(
                    (order) => Number(order.id) === Number(id)
                );

                if (orderData) {
                    let dishes = orderData.dishes;

                    if (typeof dishes === "string") {
                        dishes = JSON.parse(dishes);
                    }

                    dishes = Array.isArray(dishes) ? dishes : [];

                    const hasPrices = dishes.length > 0 &&
                        dishes.every(
                            (dish) =>
                                dish.unitPrice !== undefined &&
                                dish.unitPrice !== null &&
                                dish.subtotal !== undefined &&
                                dish.subtotal !== null
                        );

                    setOrder({
                        id: orderData.id,
                        tableNumber: orderData.table_number,
                        waiter: orderData.waiter_name || "Sin asignar",
                        dishes,
                        total: Number(orderData.total || 0),
                        hasPrices,
                        observations: orderData.observations,
                        status: orderData.status,
                        createdAt: orderData.created_at
                            ? new Date(orderData.created_at).toLocaleString("es-CO")
                            : "Sin definir",
                    });

                    setNewStatus(orderData.status);
                } else {
                    setOrder(null);
                }
            } catch (error) {
                console.error("Error al cargar la orden:", error);
                setOrder(null);
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const canUpdate = await checkUserPermission("update_order");
                setCanUpdateOrder(canUpdate);
            } catch (error) {
                console.error("Error al verificar permisos:", error);
                setCanUpdateOrder(false);
            }
        };

        loadOrder();
        loadPermissions();
    }, [id]);

    const handleUpdateStatus = async () => {
        if (newStatus === order.status) {
            return;
        }

        // Acción crítica: se pide confirmación antes de cambiar el estado
        const result = await showConfirmStatusAlert({
            title: `¿Cambiar el estado a "${newStatus}"?`,
            text: `La orden #${order.id} pasará de "${order.status}" a "${newStatus}".`,
        });

        if (!result.isConfirmed) {
            setNewStatus(order.status);
            return;
        }

        try {
            setUpdatingStatus(true);

            await updateOrderStatus(order.id, newStatus);

            setOrder((prev) => ({
                ...prev,
                status: newStatus,
            }));

            await showSuccessAlert({
                title: "Estado actualizado",
                text: `La orden #${order.id} ahora está "${newStatus}".`,
            });
        } catch (error) {
            console.error("Error al actualizar el estado:", error);
            setNewStatus(order.status);

            await showUserErrorAlert({
                title: "No se pudo cambiar el estado",
                text: error.message || "Inténtalo de nuevo en unos segundos.",
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen text-text-primary">
                Cargando información de la orden...
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen gap-4 text-text-primary">
                <p>No se encontró la orden con ID {id}.</p>

                <Button
                    size="sm"
                    variant="primary"
                    onClick={() => navigate("/dashboard/orderList")}
                >
                    ← Atrás
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col font-sans bg-panel/80 backdrop-blur-md shadow-lg">

            <div className="flex-1 p-6 flex justify-center items-center">

                <div className="w-full max-w-6xl rounded-3xl shadow-lg p-8 relative text-text-primary border-2 border-border">

                    <Button
                        size="sm"
                        variant="primary"
                        onClick={() => navigate("/dashboard/orderList")}
                    >
                        ← Atrás
                    </Button>

                    <div className="flex items-center gap-3 mb-8 mt-8 border-b border-border-strong pb-3">

                        <div className="text-4xl">
                            🧾
                        </div>

                        <h2 className="text-2xl font-bold uppercase text-text-primary">
                            Detalle de Orden #{order.id}
                        </h2>

                    </div>

                    <div className="grid md:grid-cols-2 gap-8">

                        <div className="bg-panel rounded-2xl shadow-md p-8 text-text-primary">

                            <h3 className="text-center text-2xl font-semibold mb-6">
                                Información de la orden
                            </h3>

                            <div className="grid grid-cols-[180px_1fr] gap-y-6">

                                <span className="font-semibold">
                                    Número de orden:
                                </span>
                                <span>{order.id}</span>

                                <span className="font-semibold">
                                    Número de mesa:
                                </span>
                                <span>{order.tableNumber}</span>

                                <span className="font-semibold">
                                    Mesero responsable:
                                </span>
                                <span>{order.waiter}</span>

                                <span className="font-semibold">
                                    Fecha de registro:
                                </span>
                                <span>{order.createdAt}</span>

                                <span className="font-semibold">
                                    Estado:
                                </span>

                                <span className={`font-semibold ${
                                    order.status === "Abierta"
                                        ? "text-success"
                                        : order.status === "Pagada"
                                            ? "text-brand-strong"
                                            : "text-text-secondary"
                                }`}>
                                    {order.status}
                                </span>

                            </div>

                            {canUpdateOrder && (
                                <div className="border-t border-border-soft mt-8 pt-6">

                                    <h3 className="font-semibold mb-3">
                                        Cambiar estado de la orden
                                    </h3>

                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">

                                        <Select
                                            label="Nuevo estado"
                                            name="orderStatus"
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value)}
                                            options={STATUS_OPTIONS}
                                            placeholder="Seleccione un estado"
                                            disabled={updatingStatus}
                                            className="flex-1"
                                        />

                                        {/* El botón mide 40 px; mb-1 lo centra con el campo de 48 px */}
                                        <Button
                                            variant="primary"
                                            type="button"
                                            onClick={handleUpdateStatus}
                                            disabled={updatingStatus || !newStatus || newStatus === order.status}
                                            className="mb-1 shrink-0"
                                        >
                                            {updatingStatus ? "Guardando..." : "Guardar estado"}
                                        </Button>

                                    </div>

                                </div>
                            )}

                            <div className="border-t border-border-soft mt-8 pt-6">

                                <h3 className="font-semibold mb-3">
                                    Observaciones
                                </h3>

                                <p className="text-text-secondary whitespace-pre-wrap">
                                    {order.observations || "Sin observaciones registradas."}
                                </p>

                            </div>

                        </div>

                        <div className="bg-panel rounded-2xl shadow-md p-8 text-text-primary">

                            <h3 className="text-center text-2xl font-semibold mb-6">
                                Productos de la orden
                            </h3>

                            {order.dishes.length > 0 ? (

                                <div className="flex flex-col gap-5">

                                    {order.dishes.map((dish, index) => (

                                        <div
                                            key={index}
                                            className="border-b border-border-soft pb-5"
                                        >

                                            <div className="flex justify-between items-center gap-3 mb-3">

                                                <div>
                                                    <p className="font-semibold">
                                                        {dish.productName || `Producto #${dish.productId}`}
                                                    </p>

                                                    <p className="text-sm text-text-muted">
                                                        ID: {dish.productId}
                                                    </p>
                                                </div>

                                                <span className="px-3 py-2 rounded-full bg-accent-soft border border-border font-semibold text-sm">
                                                    x {dish.quantity}
                                                </span>

                                            </div>

                                            <div className="grid grid-cols-2 gap-3 text-sm">

                                                <span className="text-text-secondary">
                                                    Precio unitario:
                                                </span>

                                                <span className="text-right font-medium">
                                                    {dish.unitPrice != null
                                                        ? formatPrice(dish.unitPrice)
                                                        : "No disponible"}
                                                </span>

                                                <span className="text-text-secondary">
                                                    Subtotal:
                                                </span>

                                                <span className="text-right font-semibold">
                                                    {dish.subtotal != null
                                                        ? formatPrice(dish.subtotal)
                                                        : "No disponible"}
                                                </span>

                                            </div>

                                        </div>

                                    ))}

                                    <div className="flex justify-between items-center border-t-2 border-border-strong pt-5 mt-2">

                                        <span className="text-lg font-bold">
                                            TOTAL:
                                        </span>

                                        <span className="text-xl font-bold text-success">
                                            {order.hasPrices
                                                ? formatPrice(order.total)
                                                : "No disponible"}
                                        </span>

                                    </div>

                                </div>

                            ) : (

                                <p className="text-center text-text-muted">
                                    No hay productos registrados en esta orden.
                                </p>

                            )}

                        </div>

                    </div>

                    <div className="flex justify-center mt-8">

                        <div className={!canUpdateOrder ? "relative cursor-not-allowed" : ""}>
                            <Button
                                size="sm"
                                variant="primary"
                                onClick={() => navigate(`/UpdateOrder/${order.id}`)}
                                disabled={!canUpdateOrder}
                            >
                                Editar orden
                            </Button>

                            {!canUpdateOrder && (
                                <div className="absolute inset-0 cursor-not-allowed" />
                            )}
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}
