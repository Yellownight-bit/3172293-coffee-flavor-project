

import { useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { Button } from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAllOrders,
    payOrder,
    updateOrderStatus,
} from "../services/orderServices.js";
import { generateOrderReceipt } from "@/shared/services/reports/generateOrderReceipt";
import PaymentModal from "../components/PaymentModal";
import { checkUserPermission } from "@/features/access/services/permissionService";
import {
    showConfirmStatusAlert,
    showReasonPromptAlert,
    showSuccessAlert,
    showUserErrorAlert,
} from "@/shared/services/alertService";
import OrderStatusBadge from "../components/OrderStatusBadge";
import {
    ORDER_STATUS,
    ORDER_NEXT_ACTION,
    canCancelOrder,
} from "../constants/orderStatus";

const ORDER_PERMISSIONS = [
    "update_order",
    "prepare_order",
    "deliver_order",
    "charge_order",
    "cancel_order",
];

const formatPrice = (value) => {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
    }).format(Number(value));
};

export default function ReadOrder() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [permissions, setPermissions] = useState({});
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [paymentOpen, setPaymentOpen] = useState(false);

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
                        paymentMethod: orderData.payment_method,
                        amountReceived: orderData.amount_received,
                        changeGiven: orderData.change_given,
                        paidAt: orderData.paid_at,
                        createdAt: orderData.created_at
                            ? new Date(orderData.created_at).toLocaleString("es-CO")
                            : "Sin definir",
                    });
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
                const results = await Promise.all(
                    ORDER_PERMISSIONS.map((code) => checkUserPermission(code))
                );

                setPermissions(
                    Object.fromEntries(
                        ORDER_PERMISSIONS.map((code, index) => [code, results[index]])
                    )
                );
            } catch (error) {
                console.error("Error al verificar permisos:", error);
                setPermissions({});
            }
        };

        loadOrder();
        loadPermissions();
    }, [id]);

    const changeStatus = async (nextStatus, reason) => {
        try {
            setUpdatingStatus(true);

            await updateOrderStatus(order.id, nextStatus, reason);

            setOrder((prev) => ({
                ...prev,
                status: nextStatus,
            }));

            await showSuccessAlert({
                title: "Estado actualizado",
                text: `La orden #${order.id} ahora está "${nextStatus}".`,
            });
        } catch (error) {
            console.error("Error al actualizar el estado:", error);

            await showUserErrorAlert({
                title: "No se pudo cambiar el estado",
                text: error.message || "Inténtalo de nuevo en unos segundos.",
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handlePayment = async (payment) => {
        try {
            setUpdatingStatus(true);

            const { order: paidOrder } = await payOrder(order.id, payment);

            setOrder((prev) => ({
                ...prev,
                status: paidOrder.status,
                paymentMethod: paidOrder.payment_method,
                amountReceived: paidOrder.amount_received,
                changeGiven: paidOrder.change_given,
                paidAt: paidOrder.paid_at,
            }));

            setPaymentOpen(false);

            await showSuccessAlert({
                title: "Pago registrado",
                text: `La orden #${order.id} quedó pagada. Ya puedes descargar el recibo.`,
            });
        } catch (error) {
            console.error("Error al registrar el pago:", error);

            await showUserErrorAlert({
                title: "No se pudo registrar el pago",
                text: error.message || "Inténtalo de nuevo en unos segundos.",
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleDownloadReceipt = () => {
        generateOrderReceipt({
            id: order.id,
            tableNumber: order.tableNumber,
            waiter: order.waiter,
            dishes: order.dishes,
            total: order.total,
            paymentMethod: order.paymentMethod,
            amountReceived: order.amountReceived,
            changeGiven: order.changeGiven,
            paidAt: order.paidAt,
        });
    };

    // Acción crítica: se pide confirmación antes de avanzar la orden
    const handleNextStep = async () => {
        const nextAction = ORDER_NEXT_ACTION[order.status];

        // El cobro se registra en su propia ventana
        if (nextAction.status === ORDER_STATUS.PAID) {
            setPaymentOpen(true);
            return;
        }

        const result = await showConfirmStatusAlert({
            title: `¿${nextAction.label}?`,
            text: `La orden #${order.id} pasará de "${order.status}" a "${nextAction.status}".`,
            confirmButtonText: "Sí, continuar",
        });

        if (result.isConfirmed) {
            await changeStatus(nextAction.status);
        }
    };

    const handleCancelOrder = async () => {
        const result = await showReasonPromptAlert({
            title: `¿Cancelar la orden #${order.id}?`,
            text: "La mesa quedará libre. Esta acción no se puede deshacer.",
            inputLabel: "Motivo de la cancelación",
            confirmButtonText: "Sí, cancelar orden",
        });

        if (result.isConfirmed) {
            await changeStatus(ORDER_STATUS.CANCELLED, result.value.trim());
        }
    };

    const nextAction = order ? ORDER_NEXT_ACTION[order.status] : null;
    const canAdvance = Boolean(nextAction && permissions[nextAction.permission]);
    const canCancel = Boolean(order && canCancelOrder(order.status) && permissions.cancel_order);
    const canEdit = Boolean(order && order.status === ORDER_STATUS.OPEN && permissions.update_order);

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

                                <span className="font-semibold">
                                    <OrderStatusBadge status={order.status} />
                                </span>

                            </div>

                            {(canAdvance || canCancel) && (
                                <div className="border-t border-border-soft mt-8 pt-6">

                                    <h3 className="font-semibold mb-3">
                                        Siguiente paso
                                    </h3>

                                    <div className="flex flex-col gap-3 sm:flex-row">

                                        {canAdvance && (
                                            <Button
                                                variant="primary"
                                                type="button"
                                                onClick={handleNextStep}
                                                disabled={updatingStatus}
                                            >
                                                {updatingStatus ? "Guardando..." : nextAction.label}
                                            </Button>
                                        )}

                                        {canCancel && (
                                            <Button
                                                variant="cancel"
                                                type="button"
                                                onClick={handleCancelOrder}
                                                disabled={updatingStatus}
                                            >
                                                Cancelar orden
                                            </Button>
                                        )}

                                    </div>

                                </div>
                            )}

                            {order.status === ORDER_STATUS.PAID && (
                                <div className="border-t border-border-soft mt-8 pt-6">

                                    <h3 className="font-semibold mb-3">
                                        Pago
                                    </h3>

                                    <dl className="grid grid-cols-[180px_1fr] gap-y-3 text-medium">
                                        <dt className="text-text-secondary">Método:</dt>
                                        <dd>{order.paymentMethod || "No registrado"}</dd>

                                        {order.paymentMethod === "Efectivo" && (
                                            <>
                                                <dt className="text-text-secondary">Recibido:</dt>
                                                <dd>{formatPrice(order.amountReceived)}</dd>

                                                <dt className="text-text-secondary">Cambio:</dt>
                                                <dd>{formatPrice(order.changeGiven)}</dd>
                                            </>
                                        )}

                                        <dt className="text-text-secondary">Fecha de pago:</dt>
                                        <dd>
                                            {order.paidAt
                                                ? new Date(order.paidAt).toLocaleString("es-CO")
                                                : "No registrada"}
                                        </dd>
                                    </dl>

                                    {order.paymentMethod && (
                                        <Button
                                            variant="secondary"
                                            type="button"
                                            onClick={handleDownloadReceipt}
                                            className="mt-4"
                                        >
                                            <Receipt aria-hidden="true" className="size-4" />
                                            Descargar recibo
                                        </Button>
                                    )}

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

                        <Button
                            size="sm"
                            variant="primary"
                            onClick={() => navigate(`/UpdateOrder/${order.id}`)}
                            disabled={!canEdit}
                        >
                            Editar orden
                        </Button>

                    </div>

                </div>

            </div>

            {paymentOpen && (
                <PaymentModal
                    isOpen={paymentOpen}
                    order={order}
                    saving={updatingStatus}
                    onClose={() => setPaymentOpen(false)}
                    onConfirm={handlePayment}
                />
            )}

        </div>
    );
}
