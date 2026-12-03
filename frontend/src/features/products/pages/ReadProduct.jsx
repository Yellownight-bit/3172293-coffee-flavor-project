
import { useEffect, useState } from "react";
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
import { ArrowLeft, Package, PackageX, Pencil } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getAllProducts } from "../services/productServices";
import { checkUserPermission } from "@/features/access/services/permissionService";
import { API_URL } from "@/features/config";

export default function ReadProduct() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [canUpdateProduct, setCanUpdateProduct] = useState(false);

    useEffect(() => {
        const loadProduct = async () => {
            try {
                const products = await getAllProducts();

                const foundProduct = products.find(
                    (item) => Number(item.id) === Number(id)
                );

                if (!foundProduct) {
                    setError(`No existe un producto con ID ${id}.`);
                    return;
                }

                setProduct(foundProduct);
            } catch (error) {
                console.error("Error al obtener el producto:", error);
                setError(error.message || "Error al cargar el producto.");
            } finally {
                setLoading(false);
            }
        };

        const loadPermissions = async () => {
            try {
                const canUpdate = await checkUserPermission("update_product");
                setCanUpdateProduct(canUpdate);
            } catch (error) {
                console.error("Error al verificar permisos:", error);
                setCanUpdateProduct(false);
            }
        };

        loadProduct();
        loadPermissions();
    }, [id]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0,
        }).format(Number(price || 0));
    };

    const goToList = () => navigate("/dashboard/productList");

    if (loading) {
        return <PageMessage loading title="Cargando producto..." />;
    }

    if (error || !product) {
        return (
            <PageMessage
                icon={PackageX}
                title="No encontramos este producto"
                description={error || `No existe un producto con ID ${id}.`}
                actionLabel="Volver a productos"
                actionIcon={ArrowLeft}
                onAction={goToList}
            />
        );
    }

    const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

    const productImage = product.product_image
        ? product.product_image.startsWith("http") ||
          product.product_image.startsWith("data:image")
            ? product.product_image
            : `${imageBaseUrl}${product.product_image.startsWith("/") ? "" : "/"}${product.product_image}`
        : null;

    return (
        <FormPage
            title="Detalle del producto"
            description="Consulta el precio, el stock y el proveedor del producto."
            icon={Package}
            onBack={goToList}
            actions={
                <Button
                    variant="primary"
                    onClick={() => navigate(`/UpdateProduct/${product.id}`)}
                    disabled={!canUpdateProduct}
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
                        alt={product.product_name}
                        title={product.product_name}
                        subtitle={product.product_category}
                    />
                }
                side={
                    <DetailStatus
                        active={product.activo}
                        activeText="Disponible"
                        inactiveText="No disponible"
                    />
                }
            >
                <DetailSection title="Datos del producto">
                    <DetailItem label="Código del producto" value={product.product_code} />
                    <DetailItem label="Precio" value={formatPrice(product.product_price)} />
                    <DetailItem label="Stock disponible" value={product.product_quantity} />
                    <DetailItem label="Proveedor" value={product.supplier_name} fallback="Sin proveedor" />
                </DetailSection>

                <DetailSection title="Descripción">
                    <p className="whitespace-pre-wrap py-3 text-medium leading-relaxed text-text-primary">
                        {product.product_description || "Sin descripción"}
                    </p>
                </DetailSection>
            </FormLayout>
        </FormPage>
    );
}
