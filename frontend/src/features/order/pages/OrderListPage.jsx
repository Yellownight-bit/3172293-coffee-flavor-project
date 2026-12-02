// Página OrderListPage (módulo Órdenes)
// Lista las órdenes por fecha, muestra el total de ventas pagadas y permite
// crear órdenes o generar el reporte según los permisos del usuario.
// - Colores y tipografía solo con tokens.
// - El filtro de fecha usa el Input compartido (48 px, con label visible).
// - "Crear orden" navega con useNavigate (antes era un botón dentro de un enlace).
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { DataTable, Button, Input, ListReportModal } from "@/shared";
import { orderColumns } from "../table/OrderColumns";
import { getAllOrders } from "../services/orderServices.js";
import { checkUserPermission } from "@/features/access/services/permissionService";
import { ORDER_STATUS, ORDER_STATUS_LIST } from "../constants/orderStatus";

const ALL_STATUSES = "Todos";

const STATUS_CHIP =
    "h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-medium font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

const orderReportFields = [
    { key: "id", label: "ID", default: true },
    { key: "table_number", label: "Mesa", default: true },
    { key: "waiter_name", label: "Mesero", default: true },
    { key: "dishes", label: "Productos", default: true },
    { key: "total", label: "Valor total", default: true },
    { key: "status", label: "Estado", default: true },
    { key: "created_at", label: "Fecha", default: true },
];

const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
});

// Convierte una fecha a "YYYY-MM-DD" usando la hora LOCAL (no UTC)
const toLocalDateKey = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

// Solo las órdenes pagadas suman al total de ventas
const isPaid = (order) => order.status === ORDER_STATUS.PAID;

export default function OrderListPage() {
    const navigate = useNavigate();

    const [isReportOpen, setIsReportOpen] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [permissions, setPermissions] = useState({
        create: false,
        report: false,
    });

    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    const todayKey = toLocalDateKey(new Date());
    const [selectedDate, setSelectedDate] = useState(todayKey);
    const [showAll, setShowAll] = useState(false);
    const [statusFilter, setStatusFilter] = useState(ALL_STATUSES);

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await getAllOrders();
                setOrders(data);
            } catch (error) {
                console.error("Error al cargar las órdenes:", error);
                setError(error.message || "Error al cargar las órdenes");
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const [canCreate, canReport] = await Promise.all([
                    checkUserPermission("create_order"),
                    checkUserPermission("report_order"),
                ]);

                setPermissions({
                    create: canCreate,
                    report: canReport,
                });
            } catch (error) {
                console.error("Error al verificar permisos:", error);
                setPermissions({ create: false, report: false });
            } finally {
                setPermissionsLoaded(true);
            }
        };

        loadOrders();
        loadPermissions();
    }, []);

    const ordersByDate = showAll
        ? orders
        : orders.filter(
              (order) => toLocalDateKey(order.created_at) === selectedDate
          );

    const filteredOrders =
        statusFilter === ALL_STATUSES
            ? ordersByDate
            : ordersByDate.filter((order) => order.status === statusFilter);

    const countByStatus = (status) =>
        status === ALL_STATUSES
            ? ordersByDate.length
            : ordersByDate.filter((order) => order.status === status).length;

    const totalSales = ordersByDate
        .filter(isPaid)
        .reduce((total, order) => total + Number(order.total || 0), 0);

    const filterLabel = showAll
        ? "todas las fechas"
        : selectedDate === todayKey
        ? "hoy"
        : selectedDate;

    return (
        <div className="p-6">
            <div className="rounded-2xl border border-panel/40 bg-panel/80 p-6 text-text-primary shadow-lg backdrop-blur-md">
                <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-title font-heading">
                        Listado de órdenes
                    </h1>

                    <div className="flex flex-wrap items-center gap-3">
                        {permissionsLoaded && permissions.report && (
                            <Button
                                variant="secondary"
                                onClick={() => setIsReportOpen(true)}
                            >
                                Generar reporte
                            </Button>
                        )}

                        {permissionsLoaded && permissions.create && (
                            <Button onClick={() => navigate("/CreateOrder")}>
                                Crear orden
                            </Button>
                        )}
                    </div>
                </header>

                {/* Filtros por fecha */}
                <div className="mb-6 flex flex-wrap items-end gap-3">
                    <Input
                        label="Fecha de las órdenes"
                        name="orderDate"
                        type="date"
                        value={selectedDate}
                        max={todayKey}
                        disabled={showAll}
                        leadingIcon={CalendarDays}
                        onChange={(e) =>
                            setSelectedDate(e.target.value || todayKey)
                        }
                        className="sm:w-64"
                    />

                    {/* Los botones miden 40 px; mb-1 los centra con el campo de 48 px */}
                    <Button
                        variant={showAll ? "primary" : "secondary"}
                        aria-pressed={showAll}
                        onClick={() => setShowAll((prev) => !prev)}
                        className="mb-1"
                    >
                        {showAll ? "Ver solo por fecha" : "Mostrar todo"}
                    </Button>

                    {!showAll && selectedDate !== todayKey && (
                        <Button
                            variant="cancel"
                            onClick={() => setSelectedDate(todayKey)}
                            className="mb-1"
                        >
                            Hoy
                        </Button>
                    )}
                </div>

                {/* Total de ventas: se anuncia cuando cambia el filtro */}
                <section
                    aria-labelledby="total-sales-title"
                    className="mb-6 rounded-2xl border border-border-soft bg-panel-muted p-5"
                >
                    <h2
                        id="total-sales-title"
                        className="text-medium font-medium text-text-secondary"
                    >
                        Total de ventas
                    </h2>

                    <p
                        aria-live="polite"
                        className="mt-2 text-title font-heading text-brand-strong"
                    >
                        {currencyFormatter.format(totalSales)}
                    </p>

                    <p className="mt-1 text-small text-text-muted">
                        Calculado con las órdenes pagadas ({filterLabel}).
                    </p>
                </section>

                {/* Filtro por estado (chips) */}
                <div
                    role="group"
                    aria-label="Filtrar por estado"
                    className="mb-4 flex gap-2 overflow-x-auto py-1"
                >
                    {[ALL_STATUSES, ...ORDER_STATUS_LIST].map((status) => {
                        const isActive = statusFilter === status;

                        return (
                            <button
                                key={status}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setStatusFilter(status)}
                                className={`${STATUS_CHIP} ${
                                    isActive
                                        ? "bg-brand-strong text-on-brand"
                                        : "border border-border bg-surface text-text-secondary hover:bg-brand-subtle"
                                }`}
                            >
                                {status} ({countByStatus(status)})
                            </button>
                        );
                    })}
                </div>

                {loading ? (
                    <p role="status" className="text-medium text-text-secondary">
                        Cargando órdenes...
                    </p>
                ) : error ? (
                    <p
                        role="alert"
                        className="rounded-lg border border-error bg-error-soft px-4 py-3 text-medium text-error"
                    >
                        {error}
                    </p>
                ) : (
                    <DataTable
                        data={filteredOrders}
                        columns={orderColumns}
                    />
                )}
            </div>

            <ListReportModal
                isOpen={isReportOpen}
                onClose={() => setIsReportOpen(false)}
                data={filteredOrders}
                fields={orderReportFields}
                title="órdenes"
                filePrefix="orders"
            />
        </div>
    );
}