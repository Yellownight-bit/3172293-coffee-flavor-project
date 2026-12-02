// Columnas de la tabla de inventario

import { RowActions } from "@/shared";
import { API_URL } from "@/features/config";

const imageBaseUrl = API_URL.replace(/\/api\/?$/, "");

// Estado de la entrada: agotado tiene prioridad sobre disponible
const getStatus = (item) => {
    if (item.is_staff) return { label: "Agotado", dot: "bg-error" };
    if (item.is_active) return { label: "Disponible", dot: "bg-success" };
    return { label: "No disponible", dot: "bg-border-strong" };
};

export const inventoryColumns = [
    {
        accessorKey: "id",
        header: "Id",
    },
    {
        accessorKey: "product_name",
        header: "Producto",
    },
    {
        accessorKey: "product_code",
        header: "Código del producto",
        cell: ({ row }) => row.original.product_code || "Sin producto",
    },
    {
        accessorKey: "product_quantity",
        header: "Stock actual",
        cell: ({ row }) => {
            const quantity = Number(row.original.product_quantity || 0);

            return (
                <span className={quantity <= 5 ? "text-error font-semibold" : ""}>
                    {quantity}
                    {quantity <= 5 && " (bajo)"}
                </span>
            );
        },
    },
    {
        accessorKey: "product_price",
        header: "Costo total",
        cell: ({ row }) => {
            return new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                maximumFractionDigits: 0,
            }).format(Number(row.original.product_price || 0));
        },
    },
    {
        accessorKey: "supplier_name",
        header: "Proveedor",
        cell: ({ row }) => row.original.supplier_name || "Sin proveedor",
    },
    {
        accessorKey: "product_entry_date",
        header: "Fecha de ingreso",
        cell: ({ row }) => {
            const date = row.original.product_entry_date;

            if (!date) return "Sin fecha";

            const parsedDate = new Date(date);

            if (isNaN(parsedDate.getTime())) return "Sin fecha";

            return parsedDate.toLocaleDateString("es-CO", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                timeZone: "UTC",
            });
        },
    },
    {
        id: "status",
        header: "Estado",
        cell: ({ row }) => {
            const status = getStatus(row.original);

            return (
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <span aria-hidden="true" className={`size-2.5 rounded-full ${status.dot}`} />
                    {status.label}
                </span>
            );
        },
    },
    {
        accessorKey: "product_image",
        header: "Imagen",
        cell: ({ row }) => {
            const inventory = row.original;
            const image = inventory.product_image;

            const imageUrl = image
                ? image.startsWith("http") || image.startsWith("data:image")
                    ? image
                    : `${imageBaseUrl}${image.startsWith("/") ? "" : "/"}${image}`
                : null;

            return imageUrl ? (
                <img
                    src={imageUrl}
                    alt={inventory.product_name}
                    className="h-10 w-10 rounded object-cover"
                />
            ) : (
                <span className="text-sm text-text-muted">
                    Sin imagen
                </span>
            );
        },
    },
    {
        id: "actions",
        header: "Acciones",
        cell: ({ row }) => (
            <RowActions
                viewTo={`/dashboard/inventoryRead/${row.original.id}`}
                editTo={`/UpdateInventory/${row.original.id}`}
                editPermission="update_inventory"
                deletePermission="delete_inventory"
                entity="registro de inventario"
                itemName={row.original.product_name}
            />
        ),
    },
];