// Componente PermissionModule (módulo Accesos)
// Muestra los permisos de un grupo o usuario agrupados por módulo y permite editarlos.
// - Colores solo con tokens: se ve bien en tema claro y oscuro.
// - Permiso directo: borde de marca. Heredado de un grupo: borde informativo y etiqueta.
// - Los mensajes no dependen solo del color: llevan texto e ícono.
import { Checkbox, Button, IconButton } from "@/shared";
import { CircleCheck, Pencil, ShieldCheck } from "lucide-react";

export default function PermissionModule({
    selectedGroupName,
    selectedUserName,
    isUserSelected = false,
    isEditing,
    hasChanges = false,
    saveError = "",
    justSaved = false,
    allPermissions = [],
    permissionsDraft = [],
    setPermissionsDraft,
    inheritedPermissions = [],
    onEdit,
    onCancel,
    onSave,
}) {
    // Comprobar si el permiso está asignado directamente
    const hasDirectPermission = (codename) =>
        permissionsDraft.some(
            (permission) => permission.permission_codename === codename
        );

    // Comprobar si el permiso se hereda de algún grupo
    const getInheritedPermission = (codename) =>
        inheritedPermissions.find(
            (permission) => permission.permission_codename === codename
        );

    // Modificar permisos del borrador
    const handlePermissionChange = (permission, checked) => {
        setPermissionsDraft((prev) => {
            if (!checked) {
                return prev.filter(
                    (item) =>
                        item.permission_codename !== permission.permission_codename
                );
            }

            if (
                prev.some(
                    (item) =>
                        item.permission_codename === permission.permission_codename
                )
            ) {
                return prev;
            }

            return [...prev, permission];
        });
    };

    // Agrupar permisos por módulo
    const permissionsByModule = allPermissions.reduce(
        (groupedPermissions, permission) => {
            const moduleName = permission.display_name || "Otros";

            if (!groupedPermissions[moduleName]) {
                groupedPermissions[moduleName] = [];
            }

            groupedPermissions[moduleName].push(permission);

            return groupedPermissions;
        },
        {}
    );

    const modules = Object.entries(permissionsByModule);

    const hasSelection = Boolean(selectedGroupName || selectedUserName);

    // Estado vacío
    if (!hasSelection) {
        return (
            <section className="flex min-h-80 min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-panel px-6 py-16 text-center">
                <div
                    aria-hidden="true"
                    className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-strong"
                >
                    <ShieldCheck className="size-6" />
                </div>

                <p className="text-body font-semibold text-text-primary">
                    Selecciona un grupo o usuario
                </p>

                <p className="mt-1 max-w-xs text-medium text-text-secondary">
                    Elige una opción en el panel de la izquierda para
                    consultar sus permisos.
                </p>
            </section>
        );
    }

    return (
        <section className="min-w-0 rounded-xl border border-border-soft bg-panel text-text-primary shadow-sm">
            {/* Cabecera */}
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-soft px-6 py-4">
                <div className="min-w-0">
                    <p className="text-small text-text-muted">
                        {isUserSelected ? "Usuario individual" : "Grupo"}
                    </p>

                    <h2 className="truncate text-subtitle font-heading">
                        {isUserSelected ? selectedUserName : selectedGroupName}
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {isEditing && hasChanges && (
                        <span className="rounded-full bg-brand-soft px-3 py-1 text-small font-medium text-text-primary">
                            Cambios sin guardar
                        </span>
                    )}

                    <span
                        className={`rounded-full px-3 py-1 text-small font-medium ${
                            isEditing
                                ? "bg-brand text-on-brand"
                                : "bg-panel-muted text-text-secondary"
                        }`}
                    >
                        {isEditing ? "Editando" : "Solo lectura"}
                    </span>

                    {!isEditing && (
                        <IconButton ariaLabel="Editar permisos" onClick={onEdit}>
                            <Pencil />
                        </IconButton>
                    )}
                </div>
            </header>

            {/* Información de permisos individuales */}
            {isUserSelected && (
                <div className="border-b border-border-soft bg-panel-muted px-6 py-4">
                    <p className="text-medium font-semibold text-text-primary">
                        Permisos individuales y heredados
                    </p>

                    <p className="mt-1 text-medium text-text-secondary">
                        Las casillas representan los permisos asignados
                        directamente al usuario. Las etiquetas indican
                        los permisos que recibe por sus grupos.
                    </p>
                </div>
            )}

            {/* Avisos */}
            {saveError && (
                <div
                    role="alert"
                    className="mx-6 mt-4 rounded-lg border border-error bg-error-soft px-4 py-3 text-medium text-error"
                >
                    {saveError}
                </div>
            )}

            {justSaved && (
                <div
                    role="status"
                    className="mx-6 mt-4 flex items-center gap-2 rounded-lg border border-success bg-panel px-4 py-3 text-medium text-text-primary"
                >
                    <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
                    Permisos guardados.
                </div>
            )}

            {/* Módulos */}
            <div className="divide-y divide-border-soft px-6">
                {modules.length === 0 && (
                    <p className="py-8 text-medium text-text-secondary">
                        No hay permisos disponibles para mostrar.
                    </p>
                )}

                {modules.map(([moduleName, permissions]) => {
                    const directCount = permissions.filter((permission) =>
                        hasDirectPermission(permission.permission_codename)
                    ).length;

                    const inheritedCount = isUserSelected
                        ? permissions.filter((permission) =>
                            getInheritedPermission(permission.permission_codename)
                        ).length
                        : 0;

                    return (
                        <div key={moduleName} className="py-6">
                            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="text-body font-semibold">
                                    Módulo {moduleName}
                                </h3>

                                <span className="shrink-0 text-medium text-text-muted">
                                    {isUserSelected
                                        ? `${directCount} directos · ${inheritedCount} heredados`
                                        : `${directCount} de ${permissions.length}`}
                                </span>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {permissions.map((permission) => {
                                    const direct = hasDirectPermission(
                                        permission.permission_codename
                                    );

                                    const inherited = isUserSelected
                                        ? getInheritedPermission(permission.permission_codename)
                                        : null;

                                    return (
                                        <div
                                            key={permission.permission_id}
                                            className={`min-w-0 break-words rounded-lg border px-3 py-1 transition-colors ${
                                                direct
                                                    ? "border-brand bg-brand-soft"
                                                    : inherited
                                                        ? "border-info bg-panel-muted"
                                                        : "border-border-soft bg-panel"
                                            }`}
                                        >
                                            <Checkbox
                                                id={`${isUserSelected ? "user" : "group"}-${permission.permission_codename}`}
                                                name={permission.permission_codename}
                                                label={permission.permission_name}
                                                checked={direct}
                                                disabled={!isEditing}
                                                onChange={(e) =>
                                                    handlePermissionChange(
                                                        permission,
                                                        e.target.checked
                                                    )
                                                }
                                            />

                                            {inherited && (
                                                <p className="mb-1 border-t border-border-soft pt-2 text-small font-medium text-info">
                                                    Heredado del grupo: {inherited.group_name}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Acciones */}
            {isEditing && (
                <footer className="flex justify-end gap-3 border-t border-border-soft px-6 py-4">
                    <Button type="button" variant="cancel" onClick={onCancel}>
                        Cancelar
                    </Button>

                    <Button
                        type="button"
                        variant="primary"
                        onClick={onSave}
                        disabled={!hasChanges}
                    >
                        Guardar
                    </Button>
                </footer>
            )}
        </section>
    );
}