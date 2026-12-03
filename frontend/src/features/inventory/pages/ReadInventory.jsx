
import { useEffect, useState } from "react";
import { ArrowLeft, Boxes, Pencil, SearchX } from "lucide-react";
import {
    Button,
    DetailItem,
    DetailMedia,
    DetailSection,
    DetailStatus,
    FormLayout,
    FormPage,
    PageMessage,
} from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import { getAllInventory } from "../services/inventoryServices.js";
import { checkUserPermission } from "@/features/access/services/permissionService";
import { API_URL } from "@/features/config";

export default function ReadInventory() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [inventory, setInventory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canUpdateInventory, setCanUpdateInventory] = useState(false);

    useEffect(() => {
        const loadInventory = async () => {
            try {
                setLoading(true);

                const inventoryList = await getAllInventory();

                const inventoryData = inventoryList.find(
                    (item) => Number(item.id) === Number(id)
                );

                if (inventoryData) {
                    setInventory({
                        id: inventoryData.id,
                        productName: inventoryData.product_name,
                        productCode: inventoryData.product_code,
                        productQuantity: inventoryData.product_quantity,
                        supplierName: inventoryData.supplier_name,
                        supplierNit: inventoryData.product_supplier_nit,
                        productDescription: inventoryData.product_description,
                        productPrice: inventoryData.product_price,
                        entryDate: inventoryData.product_entry_date,
                        productImage: inventoryData.product_image,
                        status: inventoryData.is_active,
                    });
                } else {
                    setInventory(null);
                }
            } catch (error) {
                console.error("Error al cargar el inventario:", error);
                setInventory(null);
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const canUpdate = await checkUserPermission("update_inventory");
                setCanUpdateInventory(canUpdate);
            } catch (error) {
                console.error("Error al verificar permisos:", error);
                setCanUpdateInventory(false);
            }
        };

        loadInventory();
        loadPermissions();
    }, [id]);

    const formatPrice = (price) => {
        if (price === null || price === undefined) return "No registrado";

        return Number(price).toLocaleString("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0,
        });
    };

    const formatDate = (date) => {
        if (!date) return "Sin fecha";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) return "Sin fecha";

        return parsedDate.toLocaleDateString("es-CO", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "UTC",
        });
    };

    const goToList = () => navigate("/dashboard/inventoryList");

    if (loading) {
        return <PageMessage loading title="Cargando información del inventario..." />;
    }

    if (!inventory) {
        return (
            <PageMessage
                icon={SearchX}
                title="No encontramos este registro"
                description={`No existe un registro de inventario con ID ${id}.`}
                actionLabel="Volver al inventario"
                actionIcon={ArrowLeft}
                onAction={goToList}
            />
        );
    }

    const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

    const productImage = inventory.productImage
        ? inventory.productImage.startsWith("http") ||
          inventory.productImage.startsWith("data:image")
            ? inventory.productImage
            : `${imageBaseUrl}${inventory.productImage.startsWith("/") ? "" : "/"}${inventory.productImage}`
        : null;

    return (
        <FormPage
            title={`Entrada de inventario #${inventory.id}`}
            description="Consulta la cantidad, el costo y el proveedor de esta entrada."
            icon={Boxes}
            onBack={goToList}
            actions={
                <Button
                    variant="primary"
                    onClick={() => navigate(`/UpdateInventory/${id}`)}
                    disabled={!canUpdateInventory}
                >
                    <Pencil aria-hidden="true" className="size-4" />
                    Editar
                </Button>
            }
        >
            <FormLayout
                media={
                    <DetailMedia
                        imageUrl={productImage}
                        alt={inventory.productName}
                        title={inventory.productName}
                        subtitle={inventory.productCode && `Código ${inventory.productCode}`}
                    />
                }
                side={
                    <DetailStatus
                        active={inventory.status}
                        activeText="Activo"
                        inactiveText="Inactivo"
                    />
                }
            >
                <DetailSection title="Datos de la entrada">
                    <DetailItem label="Cantidad ingresada" value={inventory.productQuantity} />
                    <DetailItem label="Costo total" value={formatPrice(inventory.productPrice)} />
                    <DetailItem label="Fecha de ingreso" value={formatDate(inventory.entryDate)} />
                </DetailSection>

                <DetailSection title="Proveedor">
                    <DetailItem label="Nombre" value={inventory.supplierName} />
                    <DetailItem label="NIT" value={inventory.supplierNit} />
                </DetailSection>

                <DetailSection title="Descripción">
                    <p className="whitespace-pre-wrap py-3 text-medium leading-relaxed text-text-primary">
                        {inventory.productDescription || "Sin descripción"}
                    </p>
                </DetailSection>
            </FormLayout>
        </FormPage>
    );
}
