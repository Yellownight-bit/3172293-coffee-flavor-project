// Componente RowActions
// Botones Editar / Eliminar / Ver de cada fila de tabla, reutilizable en todos los módulos.
// - Permisos con usePermissions (una petición por permiso, no por fila).
// - IconButton M3: 40 px visibles, 48 px de área táctil, aria-label descriptivo.
// - Sin permiso: botón deshabilitado con mensaje al pasar el mouse.
// - Eliminar pide confirmación. Si el módulo no envía onDelete, avisa que no está
//   disponible (en Coffee Flavor los registros se deshabilitan, no se eliminan).
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import IconButton from "./IconButton";
import {
  showConfirmDeleteAlert,
  showInfoAlert,
  showOpsAlert,
  showSuccessAlert,
} from "@/shared/services/alertService";
import usePermissions from "@/features/access/hooks/usePermissions";

// Botón con mensaje de ayuda (el title va en el span porque un botón deshabilitado no lo muestra)
function Action({ allowed, loaded, label, onClick, children }) {
  const hint = !loaded
    ? "Verificando permisos..."
    : allowed
      ? label
      : "No tienes permiso para esta acción";

  return (
    <span title={hint} className={allowed ? "" : "cursor-not-allowed"}>
      <IconButton
        ariaLabel={allowed ? label : `${label} (sin permiso)`}
        onClick={onClick}
        disabled={!allowed}
      >
        {children}
      </IconButton>
    </span>
  );
}

export default function RowActions({
  viewTo,             // Ruta de detalle
  editTo,             // Ruta de edición
  editPermission,     // Código del permiso, ej. "update_user"
  deletePermission,   // Código del permiso, ej. "delete_user"
  entity = "registro",// Nombre del tipo de dato, ej. "usuario"
  itemName = "",      // Nombre del registro, ej. "Juan Pérez"
  onDelete,           // async () => {} cuando exista la acción en el backend
}) {
  const navigate = useNavigate();
  const { permissions, loaded } = usePermissions([editPermission, deletePermission]);

  const canEdit = loaded && (!editPermission || permissions[editPermission]);
  const canDelete = loaded && (!deletePermission || permissions[deletePermission]);
  const target = itemName ? `${entity} ${itemName}` : entity;

  const handleDelete = async () => {
    const result = await showConfirmDeleteAlert({
      title: `¿Eliminar ${entity}?`,
      text: `¿Estás seguro de eliminar ${target}?`,
    });

    if (!result.isConfirmed) return;

    if (!onDelete) {
        await showInfoAlert({
        title: "Función no disponible",
        text: "Los registros no se eliminan del sistema; se deshabilitan.",
      });
      return;
    }

    try {
      await onDelete();
      await showSuccessAlert({
        title: "Registro eliminado",
        text: "La acción se realizó correctamente.",
      });
    } catch (error) {
      console.error("Error al eliminar:", error);
      await showOpsAlert({ text: "No se pudo eliminar el registro." });
    }
  };

  return (
    <div className="flex items-center gap-1">
      {editTo && (
        <Action
          allowed={canEdit}
          loaded={loaded}
          label={`Editar ${target}`}
          onClick={() => navigate(editTo)}
        >
          <Pencil />
        </Action>
      )}

      {deletePermission && (
        <Action
          allowed={canDelete}
          loaded={loaded}
          label={`Eliminar ${target}`}
          onClick={handleDelete}
        >
          <Trash2 />
        </Action>
      )}

      {viewTo && (
        <Action allowed loaded label={`Ver ${target}`} onClick={() => navigate(viewTo)}>
          <Eye />
        </Action>
      )}
    </div>
  );
}