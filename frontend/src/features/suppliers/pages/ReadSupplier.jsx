
import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, SearchX, Truck } from "lucide-react";
import {
    Button,
    DetailItem,
    DetailMedia,
    DetailSection,
    DetailStatus,
    FormLayout,
    FormPage,
    PageMessage,
    StatusSwitch,
} from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAllSuppliers,
    updateSupplierStatus,
} from "../services/supplierServices.js";
import { checkUserPermission } from "@/features/access/services/permissionService";
import { API_URL } from "@/features/config";

export default function ReadSupplier() {

    const navigate = useNavigate();
    const { id } = useParams();

    const [supplier, setSupplier] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canDisableSupplier, setCanDisableSupplier] = useState(false);
    const [canUpdateSupplier, setCanUpdateSupplier] = useState(false);

    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http")) return image;

        const serverUrl = API_URL.replace(/\/api\/?$/, "");

        return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
    };

    useEffect(() => {

        const loadSupplier = async () => {
            try {
                setLoading(true);

                try {
                    const [canDisable, canUpdate] = await Promise.all([
                        checkUserPermission("disable_supplier"),
                        checkUserPermission("update_supplier"),
                    ]);

                    setCanDisableSupplier(canDisable);
                    setCanUpdateSupplier(canUpdate);
                } catch (error) {
                    console.error("Error al verificar los permisos:", error);
                    setCanDisableSupplier(false);
                    setCanUpdateSupplier(false);
                }

                const suppliers = await getAllSuppliers();

                const supplierData = suppliers.find(
                    (supplier) => Number(supplier.id) === Number(id)
                );

                if (supplierData) {

                    let suppliedProducts = supplierData.supplied_products || [];

                    if (typeof suppliedProducts === "string") {
                        try {
                            suppliedProducts = JSON.parse(suppliedProducts);
                        } catch {
                            suppliedProducts = [];
                        }
                    }

                    if (!Array.isArray(suppliedProducts)) {
                        suppliedProducts = [];
                    }

                    setSupplier({
                        id: supplierData.id,
                        companyName: supplierData.supplier_name,
                        documentType: supplierData.supplier_document_type,
                        documentNumber: supplierData.supplier_document_number,
                        supplierEmail: supplierData.supplier_email,
                        supplierPhone: supplierData.supplier_phone,
                        supplierAddress: supplierData.supplier_address,
                        supplierImage: supplierData.supplier_image || null,
                        productTypes: suppliedProducts,
                        status: supplierData.is_active,
                    });

                } else {
                    setSupplier(null);
                }

            } catch (error) {
                console.error("Error al cargar el proveedor:", error);
                setSupplier(null);
            } finally {
                setLoading(false);
            }
        };

        loadSupplier();

    }, [id]);

    const handleStatusChange = async (value) => {
        try {
            await updateSupplierStatus(supplier.id, value);

            setSupplier((currentSupplier) => ({
                ...currentSupplier,
                status: value,
            }));

        } catch (error) {
            console.error("Error al cambiar el estado del proveedor:", error);
        }
    };

    const goToList = () => navigate("/dashboard/supplierList");

    if (loading) {
        return <PageMessage loading title="Cargando información del proveedor..." />;
    }

    if (!supplier) {
        return (
            <PageMessage
                icon={SearchX}
                title="No encontramos este proveedor"
                description={`No existe un proveedor con ID ${id}.`}
                actionLabel="Volver a proveedores"
                actionIcon={ArrowLeft}
                onAction={goToList}
            />
        );
    }

    return (
        <FormPage
            title="Perfil del proveedor"
            description="Consulta los datos de contacto y los productos que suministra."
            icon={Truck}
            onBack={goToList}
            actions={
                <Button
                    variant="primary"
                    onClick={() => navigate(`/UpdateSupplier/${supplier.id}`)}
                    disabled={!canUpdateSupplier}
                >
                    <Pencil aria-hidden="true" className="size-4" />
                    Editar
                </Button>
            }
        >
            <FormLayout
                media={
                    <DetailMedia
                        imageUrl={getImageUrl(supplier.supplierImage)}
                        alt={`Imagen de ${supplier.companyName}`}
                        title={supplier.companyName}
                        subtitle={`${supplier.documentType || "Documento"} ${supplier.documentNumber || ""}`.trim()}
                    />
                }
                side={
                    <DetailStatus
                        active={supplier.status}
                        activeText="Proveedor activo"
                        inactiveText="Proveedor desactivado"
                    >
                        <StatusSwitch
                            checked={supplier.status}
                            onChange={handleStatusChange}
                            disabled={!canDisableSupplier}
                            label="Estado del proveedor"
                        />
                    </DetailStatus>
                }
            >
                <DetailSection title="Datos de contacto">
                    <DetailItem label="Tipo de documento" value={supplier.documentType} />
                    <DetailItem label="Número de documento" value={supplier.documentNumber} />
                    <DetailItem label="Dirección" value={supplier.supplierAddress} />
                    <DetailItem label="Teléfono" value={supplier.supplierPhone} />
                    <DetailItem label="Correo electrónico" value={supplier.supplierEmail} />
                </DetailSection>

                <DetailSection title="Productos que suministra">
                    {supplier.productTypes.length > 0 ? (
                        <ul className="flex flex-wrap gap-2 py-3">
                            {supplier.productTypes.map((product, index) => (
                                <li
                                    key={index}
                                    className="rounded-full border border-border-soft bg-panel-muted px-3 py-1.5 text-small text-text-primary"
                                >
                                    {typeof product === "string"
                                        ? product
                                        : product.productName || product.product_name || product.name || "Producto"}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-3 text-medium italic text-text-muted">
                            No hay productos registrados.
                        </p>
                    )}
                </DetailSection>
            </FormLayout>
        </FormPage>
    );
}
