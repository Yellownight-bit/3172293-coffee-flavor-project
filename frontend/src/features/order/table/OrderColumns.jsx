import { RowActions } from "@/shared";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { ORDER_STATUS } from "../constants/orderStatus";

export const orderColumns = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "table_number",
    header: "Mesa",
  },
  {
    accessorKey: "waiter_name",
    header: "Mesero",
    cell: ({ getValue }) => getValue() || "Sin asignar",
  },
  {
    accessorKey: "dishes",
    header: "Productos",
    cell: ({ row }) => {
      const dishes = row.original.dishes;

      return Array.isArray(dishes)
        ? dishes.reduce(
            (total, dish) => total + Number(dish.quantity || 0),
            0
          ) + " unidades"
        : "Sin productos";
    },
  },
  {
    accessorKey: "total",
    header: "Valor total",
    cell: ({ row }) => {
      const value = Number(row.original.total || 0);

      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
      }).format(value);
    },
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "created_at",
    header: "Fecha",
    cell: ({ row }) => {
      const date = row.original.created_at;

      return date
        ? new Date(date).toLocaleDateString("es-CO")
        : "Sin fecha";
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => (
      <RowActions
        viewTo={`/dashboard/orderRead/${row.original.id}`}
        editTo={
          row.original.status === ORDER_STATUS.OPEN
            ? `/UpdateOrder/${row.original.id}`
            : undefined
        }
        editPermission="update_order"
        deletePermission="delete_order"
        entity="orden"
        itemName={`#${row.original.id}`}
      />
    ),
  },
];
