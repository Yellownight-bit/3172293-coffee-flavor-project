import { StatusSwitch, RowActions } from "@/shared";

export const suppliersColumns = (
  handleStatusChange,
  canDisableSupplier
) => [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "supplier_name",
    header: "Compañía",
  },
  {
    accessorKey: "supplier_document_number",
    header: "NIT",
  },
  {
    accessorKey: "supplier_email",
    header: "Email",
  },
  {
    accessorKey: "supplier_phone",
    header: "Teléfono",
  },
  {
    accessorKey: "supplier_address",
    header: "Dirección",
  },
  {
    accessorKey: "is_active",
    header: "Estado",
    cell: ({ row }) => {
      const supplier = row.original;

      return (
        <StatusSwitch
          checked={supplier.is_active}
          onChange={(value) =>
            handleStatusChange(supplier.id, value)
          }
          disabled={!canDisableSupplier}
        />
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <RowActions
        viewTo={`/dashboard/supplierRead/${row.original.id}`}
        editTo={`/UpdateSupplier/${row.original.id}`}
        editPermission="update_supplier"
        deletePermission="delete_supplier"
        entity="proveedor"
        itemName={row.original.supplier_name}
      />
    ),
  },
];
