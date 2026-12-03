import { RowActions } from "@/shared";
import { API_URL } from "@/features/config";

const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

const LOW_STOCK_LIMIT = 5;

export const productColumns = [
    {
        accessorKey: "id",
        header: "Id",
    },
    {
        accessorKey: "product_name",
        header: "Producto",
    },
    {
        accessorKey: "product_category",
        header: "Categoría",
    },
    {
        accessorKey: "product_price",
        header: "Precio",
        cell: ({ row }) => {
            const price = Number(row.original.product_price || 0);

            return new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                maximumFractionDigits: 0,
            }).format(price);
        },
    },
    {
        accessorKey: "product_quantity",
        header: "Stock",
        cell: ({ row }) => {
            const stock = Number(row.original.product_quantity || 0);

            if (stock > LOW_STOCK_LIMIT) return stock;

            return (
                <span className="whitespace-nowrap font-semibold text-error">
                    {stock} · {stock === 0 ? "Agotado" : "Bajo"}
                </span>
            );
        },
    },
    {
        accessorKey: "product_description",
        header: "Descripción",
        cell: ({ row }) => (
            <span title={row.original.product_description} className="line-clamp-2 max-w-xs">
                {row.original.product_description}
            </span>
        ),
    },
    {
        accessorKey: "product_image",
        header: "Imagen",
        cell: ({ row }) => {
            const product = row.original;
            const image = product.product_image;

            const imageUrl = image
                ? image.startsWith("http") || image.startsWith("data:image")
                    ? image
                    : `${imageBaseUrl}${image.startsWith("/") ? "" : "/"}${image}`
                : null;

            return imageUrl ? (
                <img
                    src={imageUrl}
                    alt={product.product_name}
                    className="h-10 w-10 rounded object-cover"
                />
            ) : (
                <span className="text-small text-text-muted">
                    Sin imagen
                </span>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <RowActions
                viewTo={`/dashboard/productRead/${row.original.id}`}
                editTo={`/UpdateProduct/${row.original.id}`}
                editPermission="update_product"
                deletePermission="delete_product"
                entity="producto"
                itemName={row.original.product_name}
            />
        ),
    },
];
