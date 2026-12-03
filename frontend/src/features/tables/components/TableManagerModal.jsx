// Ventana para administrar las mesas del restaurante (solo administrador)
// - Muestra el mismo plano de la orden, incluidas las mesas deshabilitadas.
// - Cada mesa se puede editar o habilitar/deshabilitar; al final se agrega una nueva.
// - Accesible: role="dialog", aria-modal, título ligado y Escape para cerrar.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Plus, X } from "lucide-react";
import { IconButton, StatusSwitch } from "@/shared";
import { showUserErrorAlert } from "@/shared/services/alertService";
import TableGraphic from "@/features/order/components/TableGraphic";
import { getVariant } from "@/features/order/constants/tableLayout";
import TableFormModal from "./TableFormModal";
import { getAllTables, updateTableStatus } from "../services/tableServices";

const byNumber = (a, b) => a.table_number - b.table_number;

export default function TableManagerModal({ onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  const [tables, setTables] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({ open: false, table: null });

  useEffect(() => {
    getAllTables()
      .then(setTables)
      .catch((error) => setLoadError(error.message));
  }, []);

  useEffect(() => {
    if (form.open) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [form.open, onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();

    return () => previousFocus?.focus?.();
  }, []);

  const handleStatusChange = async (id, value) => {
    try {
      const { table } = await updateTableStatus(id, value);

      setTables((current) =>
        current.map((item) => (item.id === id ? table : item))
      );
    } catch (error) {
      showUserErrorAlert({ title: "No se pudo cambiar el estado", text: error.message });
    }
  };

  const handleSaved = (saved) => {
    setTables((current) => {
      const exists = current.some((item) => item.id === saved.id);

      return (
        exists
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved]
      ).sort(byNumber);
    });

    setForm({ open: false, table: null });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-overlay/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-4xl flex-col gap-5 overflow-y-auto rounded-3xl bg-panel p-6 text-text-primary shadow-2xl outline-none"
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-heading text-subtitle">
              Administrar mesas
            </h2>
            <p className="mt-1 text-medium text-text-secondary">
              Agrega mesas, cambia sus puestos o deshabilita las que no se usen.
            </p>
          </div>

          <IconButton ariaLabel="Cerrar" onClick={onClose}>
            <X />
          </IconButton>
        </header>

        {loadError ? (
          <p role="alert" className="text-medium text-error">
            {loadError}
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {tables.map((table, index) => {
              const state = table.is_active ? "available" : "disabled";

              return (
                <li
                  key={table.id}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 ${
                    table.is_active ? "border-border bg-surface" : "border-border-soft bg-surface-muted"
                  }`}
                >
                  <TableGraphic
                    variant={getVariant({ ...table, value: table.table_number }, index)}
                    state={state}
                    number={table.table_number}
                  />

                  <span className={`text-small ${table.is_active ? "text-text-secondary" : "text-text-muted"}`}>
                    {table.capacity} puestos · {table.is_active ? "Habilitada" : "Deshabilitada"}
                  </span>

                  <div className="flex items-center gap-2">
                    <IconButton
                      size="sm"
                      ariaLabel={`Editar mesa ${table.table_number}`}
                      onClick={() => setForm({ open: true, table })}
                    >
                      <Pencil />
                    </IconButton>

                    <StatusSwitch
                      checked={table.is_active}
                      onChange={(value) => handleStatusChange(table.id, value)}
                      label={`Mesa ${table.table_number} habilitada`}
                    />
                  </div>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                onClick={() => setForm({ open: true, table: null })}
                className="flex size-full min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-text-secondary transition-colors hover:border-brand-strong hover:bg-brand-subtle hover:text-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <Plus aria-hidden="true" />
                <span className="text-medium font-heading">Agregar mesa</span>
              </button>
            </li>
          </ul>
        )}
      </section>

      {form.open && (
        <TableFormModal
          isOpen
          table={form.table}
          onClose={() => setForm({ open: false, table: null })}
          onSaved={handleSaved}
          stacked
        />
      )}
    </div>,
    document.body
  );
}
