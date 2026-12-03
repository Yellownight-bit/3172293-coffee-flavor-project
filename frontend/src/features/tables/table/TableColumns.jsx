import { Pencil } from "lucide-react";
import { IconButton, StatusSwitch } from "@/shared";

export const tableColumns = ({ onStatusChange, onEdit, canDisable, canEdit }) => [
  {
    accessorKey: "table_number",
    header: "Mesa",
    cell: ({ row }) => `Mesa ${row.original.table_number}`,
  },
  {
    accessorKey: "capacity",
    header: "Capacidad",
    cell: ({ row }) =>
      `${row.original.capacity} ${row.original.capacity === 1 ? "puesto" : "puestos"}`,
  },
  {
    accessorKey: "is_active",
    header: "Estado",
    cell: ({ row }) => (
      <StatusSwitch
        checked={row.original.is_active}
        onChange={(value) => onStatusChange(row.original.id, value)}
        disabled={!canDisable}
        label={`Mesa ${row.original.table_number} habilitada`}
      />
    ),
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => (
      <span
        title={canEdit ? "Editar mesa" : "No tienes permiso para esta acción"}
        className={canEdit ? "" : "cursor-not-allowed"}
      >
        <IconButton
          ariaLabel={`Editar mesa ${row.original.table_number}`}
          disabled={!canEdit}
          onClick={() => onEdit(row.original)}
        >
          <Pencil />
        </IconButton>
      </span>
    ),
  },
];
