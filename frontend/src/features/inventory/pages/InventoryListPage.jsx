import { useEffect, useState } from "react";
import { DataTable, Button, ListReportModal } from "@/shared";
import { inventoryColumns } from "../table/InventoryColumns";
import { getAllInventory } from "../services/inventoryServices";
import { useNavigate } from "react-router-dom";
import { PackagePlus } from "lucide-react";
import { checkUserPermission } from "@/features/access/services/permissionService";

const inventoryReportFields = [
    { key: "product_name", label: "Producto", default: true },
    { key: "product_id", label: "Código del producto", default: true },
    { key: "product_quantity", label: "Stock actual", default: true },
    { key: "product_price", label: "Costo total", default: true },
    { key: "product_supplier_names", label: "Proveedor", default: true },
    { key: "product_entry_date", label: "Fecha de ingreso", default: true },
];

export default function InventoryListPage() {
    const navigate = useNavigate();

    const [inventory, setInventory] = useState([]);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [permissions, setPermissions] = useState({
        create: false,
        report: false,
    });

    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    useEffect(() => {
        const loadInventory = async () => {
            try {
                const data = await getAllInventory();
                setInventory(data);
            } catch (error) {
                console.error("Error al cargar el inventario:", error);
                setError(error.message || "Error al cargar el inventario");
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const [canCreate, canReport] = await Promise.all([
                    checkUserPermission("create_inventory"),
                    checkUserPermission("report_inventory"),
                ]);

                setPermissions({
                    create: canCreate,
                    report: canReport,
                });
            } catch (error) {
                console.error("Error al verificar permisos:", error);

                setPermissions({
                    create: false,
                    report: false,
                });
            } finally {
                setPermissionsLoaded(true);
            }
        };

        loadInventory();
        loadPermissions();
    }, []);

    return (
        <div className="p-6">
            <div
                className="
                    rounded-2xl
                    bg-panel/80
                    backdrop-blur-md
                    shadow-lg
                    p-6
                    border border-panel/40
                "
            >
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-xl font-semibold text-text-primary">
                        Listado de inventario
                    </h1>

                    <div className="flex gap-4">
                        <Button
                            variant="secondary"
                            onClick={() => setIsReportOpen(true)}
                            disabled={
                                loading ||
                                inventory.length === 0 ||
                                !permissionsLoaded ||
                                !permissions.report
                            }
                        >
                            Generar reporte
                        </Button>

                        <Button
                            variant="primary"
                            onClick={() => navigate("/CreateInventory")}
                            disabled={!permissionsLoaded || !permissions.create}
                            className="gap-2"
                        >
                            <PackagePlus aria-hidden="true" className="size-5" />
                            Registrar entrada
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <p className="text-center py-6 text-text-secondary">
                        Cargando inventario...
                    </p>
                ) : error ? (
                    <p className="text-center py-6 text-error">
                        {error}
                    </p>
                ) : (
                    <DataTable
                        data={inventory}
                        columns={inventoryColumns}
                    />
                )}
            </div>

            <ListReportModal
                isOpen={isReportOpen}
                onClose={() => setIsReportOpen(false)}
                title="inventario"
                data={inventory}
                fields={inventoryReportFields}
                filePrefix="inventory"
            />
        </div>
    );
}