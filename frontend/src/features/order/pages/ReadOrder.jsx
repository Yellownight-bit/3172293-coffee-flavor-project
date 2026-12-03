

import { useEffect, useState } from "react";
import { ArrowLeft, Download, Pencil, Printer, ReceiptText, SearchX } from "lucide-react";
import {
    Button,
    DetailItem,
    DetailSection,
    FormLayout,
    FormPage,
    PageMessage,
} from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAllOrders,
    payOrder,
    updateOrderStatus,
} from "../services/orderServices.js";
import {
    generateOrderReceipt,
    printOrderReceipt,
} from "@/shared/services/reports/generateOrderReceipt";
import PaymentModal from "../components/PaymentModal";
import { checkUserPermission } from "@/features/access/services/permissionService";
import {
    showConfirmStatusAlert,
    showReasonPromptAlert,
    showSuccessAlert,
    showUserErrorAlert,
} from "@/shared/services/alertService";
import OrderProgress from "../components/OrderProgress";
import {
    CASH,
    PAYMENT_FIELDS,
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
                        cancelReason: orderData.cancel_reason,
                        status: orderData.status,
                        paymentMethod: orderData.payment_method,
                        amountReceived: orderData.amount_received,
                        changeGiven: orderData.change_given,
                        paymentProvider: orderData.payment_provider,
                        paymentReference: orderData.payment_reference,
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
                cancelReason: reason ?? prev.cancelReason,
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
                paymentProvider: paidOrder.payment_provider,
                paymentReference: paidOrder.payment_reference,
                paidAt: paidOrder.paid_at,
            }));

            setPaymentOpen(false);

            await showSuccessAlert({
                title: "Pago registrado",
                text: `La orden #${order.id} quedó pagada. Ya puedes imprimir o descargar el recibo.`,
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

    const getReceiptData = () => ({
        id: order.id,
        tableNumber: order.tableNumber,
        waiter: order.waiter,
        dishes: order.dishes,
        total: order.total,
        paymentMethod: order.paymentMethod,
        amountReceived: order.amountReceived,
        changeGiven: order.changeGiven,
        paymentProvider: order.paymentProvider,
        paymentReference: order.paymentReference,
        paidAt: order.paidAt,
    });

    const handlePrintReceipt = () => printOrderReceipt(getReceiptData());

    const handleDownloadReceipt = () => generateOrderReceipt(getReceiptData());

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

    const goToList = () => navigate("/dashboard/orderList");

    if (loading) {
        return <PageMessage loading title="Cargando información de la orden..." />;
    }

    if (!order) {
        return (
            <PageMessage
                icon={SearchX}
                title="No encontramos esta orden"
                description={`No existe una orden con ID ${id}.`}
                actionLabel="Volver a órdenes"
                actionIcon={ArrowLeft}
                onAction={goToList}
            />
        );
    }

    const isPaid = order.status === ORDER_STATUS.PAID;
    const isCancelled = order.status === ORDER_STATUS.CANCELLED;

    // Panel de acciones: depende del estado de la orden
    let actionsPanel = null;

    if (isCancelled) {
        actionsPanel = (
            <DetailSection title="Motivo de la cancelación">
                <p className="whitespace-pre-wrap py-3 text-medium leading-relaxed text-text-primary">
                    {order.cancelReason || "Sin motivo registrado."}
                </p>
            </DetailSection>
        );
    } else if (isPaid) {
        actionsPanel = (
            <DetailSection title="Pago">
                <DetailItem label="Método" value={order.paymentMethod} />

                {order.paymentMethod === CASH && (
                    <>
                        <DetailItem label="Recibido" value={formatPrice(order.amountReceived)} />
                        <DetailItem label="Cambio" value={formatPrice(order.changeGiven)} />
                    </>
                )}

                {PAYMENT_FIELDS[order.paymentMethod] && order.paymentProvider && (
                    <>
                        <DetailItem
                            label={PAYMENT_FIELDS[order.paymentMethod].provider}
                            value={order.paymentProvider}
                        />
                        <DetailItem
                            label={PAYMENT_FIELDS[order.paymentMethod].reference}
                            value={order.paymentReference}
                        />
                    </>
                )}

                <DetailItem
                    label="Fecha de pago"
                    value={order.paidAt ? new Date(order.paidAt).toLocaleString("es-CO") : ""}
                />

                {order.paymentMethod && (
                    <div className="mt-4 flex flex-col gap-3">
                        <Button
                            variant="primary"
                            type="button"
                            onClick={handlePrintReceipt}
                            className="w-full"
                        >
                            <Printer aria-hidden="true" className="size-4" />
                            Imprimir recibo
                        </Button>

                        <Button
                            variant="secondary"
                            type="button"
                            onClick={handleDownloadReceipt}
                            className="w-full"
                        >
                            <Download aria-hidden="true" className="size-4" />
                            Descargar recibo
                        </Button>
                    </div>
                )}
            </DetailSection>
        );
    } else if (canAdvance || canCancel) {
        actionsPanel = (
            <DetailSection title="Siguiente paso">
                <div className="flex flex-col gap-3 pt-3">
                    {canAdvance && (
                        <Button
                            variant="primary"
                            type="button"
                            onClick={handleNextStep}
                            disabled={updatingStatus}
                            className="w-full"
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
                            className="w-full"
                        >
                            Cancelar orden
                        </Button>
                    )}
                </div>
            </DetailSection>
        );
    }

    return (
        <FormPage
            title={`Orden #${order.id}`}
            description={`Mesa ${order.tableNumber} · ${order.waiter} · ${order.createdAt}`}
            icon={ReceiptText}
            onBack={goToList}
            actions={
                <Button
                    variant="cancel"
                    onClick={() => navigate(`/UpdateOrder/${order.id}`)}
                    disabled={!canEdit}
                >
                    <Pencil aria-hidden="true" className="size-4" />
                    Editar
                </Button>
            }
        >
            <div className="mb-6">
                <OrderProgress status={order.status} />
            </div>

            <FormLayout
                reverse
                media={actionsPanel}
            >
                <DetailSection title="Productos">
                    {order.dishes.length > 0 ? (
                        <>
                            <ul className="divide-y divide-border-soft">
                                {order.dishes.map((dish, index) => (
                                    <li key={index} className="flex items-center gap-3 py-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-panel-muted text-medium font-semibold text-text-primary">
                                            {dish.quantity}×
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-medium font-semibold text-text-primary">
                                                {dish.productName || `Producto #${dish.productId}`}
                                            </p>

                                            <p className="text-small text-text-secondary">
                                                {dish.unitPrice != null
                                                    ? `${formatPrice(dish.unitPrice)} c/u`
                                                    : "Precio no disponible"}
                                            </p>
                                        </div>

                                        <span className="shrink-0 text-medium font-semibold text-text-primary">
                                            {dish.subtotal != null ? formatPrice(dish.subtotal) : "—"}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
                                <span className="text-medium text-text-secondary">Total</span>

                                <span className="text-title font-heading text-text-primary">
                                    {order.hasPrices ? formatPrice(order.total) : "No disponible"}
                                </span>
                            </div>
                        </>
                    ) : (
                        <p className="py-3 text-medium italic text-text-muted">
                            No hay productos registrados en esta orden.
                        </p>
                    )}
                </DetailSection>

                <DetailSection title="Observaciones">
                    <p className="whitespace-pre-wrap py-3 text-medium leading-relaxed text-text-primary">
                        {order.observations || "Sin observaciones registradas."}
                    </p>
                </DetailSection>
            </FormLayout>

            {paymentOpen && (
                <PaymentModal
                    isOpen={paymentOpen}
                    order={order}
                    saving={updatingStatus}
                    onClose={() => setPaymentOpen(false)}
                    onConfirm={handlePayment}
                />
            )}
        </FormPage>
    );
}
