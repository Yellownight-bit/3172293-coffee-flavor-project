import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { DataTable, Button, FormPage, ListReportModal } from "@/shared";
import { productColumns } from "../table/ProductColumns";
import { getAllProducts } from "../services/productServices";
import { useNavigate, useSearchParams } from "react-router-dom";
import { checkUserPermission } from "@/features/access/services/permissionService";

const productReportFields = [
    { key: "product_name", label: "Producto", default: true },
    { key: "product_price", label: "Precio", default: true },
    { key: "product_quantity", label: "Stock", default: true },
    { key: "product_description", label: "Descripción", default: true },
    { key: "product_category", label: "Categoría", default: true },
];

export default function ProductListPage() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Texto que llega desde el buscador del Navbar (?buscar=...)
    const [searchParams] = useSearchParams();
    const search = searchParams.get("buscar") ?? "";

    const [permissions, setPermissions] = useState({
        create: false,
        report: false,
    });

    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await getAllProducts();
                setProducts(data);
            } catch (error) {
                console.error("Error al cargar productos:", error);
                setError(error.message || "Error al cargar los productos");
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const [canCreate, canReport] = await Promise.all([
                    checkUserPermission("create_product"),
                    checkUserPermission("report_product"),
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

        loadProducts();
        loadPermissions();
    }, []);

    return (
        <>
            <FormPage
                title="Productos"
                description="Consulta el menú con sus precios, stock y estado."
                icon={Package}
                actions={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => setIsReportOpen(true)}
                            disabled={
                                loading ||
                                products.length === 0 ||
                                !permissionsLoaded ||
                                !permissions.report
                            }
                        >
                            Generar reporte
                        </Button>

                        <Button
                            variant="primary"
                            onClick={() => navigate("/CreateProduct")}
                            disabled={!permissionsLoaded || !permissions.create}
                        >
                            Crear producto
                        </Button>
                    </>
                }
            >
                {loading ? (
                    <p className="text-center py-6 text-text-secondary">
                        Cargando productos...
                    </p>
                ) : error ? (
                    <p className="text-center py-6 text-error">
                        {error}
                    </p>
                ) : (
                    <DataTable
                        key={search}
                        data={products}
                        columns={productColumns}
                        initialSearch={search}
                    />
                )}
            </FormPage>

            <ListReportModal
                isOpen={isReportOpen}
                onClose={() => setIsReportOpen(false)}
                title="productos"
                data={products}
                fields={productReportFields}
                filePrefix="products"
            />
        </>
    );
}