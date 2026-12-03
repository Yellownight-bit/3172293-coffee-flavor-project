// Ventana para crear o editar una mesa
// - Accesible: role="dialog", aria-modal, título ligado, foco al abrir y Escape para cerrar.
// - Pide el número de la mesa y cuántos puestos tiene.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Input } from "@/shared";
import { createTable, updateTable } from "../services/tableServices";

const MAX_CAPACITY = 12;

const toForm = (table) => ({
  tableNumber: table ? String(table.table_number) : "",
  capacity: table ? String(table.capacity) : "4",
});

const isWholeNumber = (value, min, max) => {
  const number = Number(value);
  return value !== "" && Number.isInteger(number) && number >= min && number <= max;
};

export default function TableFormModal({ isOpen, table, onClose, onSaved }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  const [form, setForm] = useState(() => toForm(table));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(table);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector("input")?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!isWholeNumber(form.tableNumber, 1, 999)) {
      newErrors.tableNumber = "Escribe un número entre 1 y 999.";
    }

    if (!isWholeNumber(form.capacity, 1, MAX_CAPACITY)) {
      newErrors.capacity = `Escribe entre 1 y ${MAX_CAPACITY} puestos.`;
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const values = {
      tableNumber: Number(form.tableNumber),
      capacity: Number(form.capacity),
    };

    try {
      setSaving(true);

      const data = isEditing
        ? await updateTable(table.id, values)
        : await createTable(values);

      onSaved(data.table);
    } catch (error) {
      setErrors({ form: error.message });
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-overlay/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        noValidate
        className="flex max-h-full w-full max-w-sm flex-col gap-6 overflow-y-auto rounded-3xl bg-panel p-6 text-text-primary shadow-2xl"
      >
        <h2 id={titleId} className="font-heading text-subtitle">
          {isEditing ? `Editar mesa ${table.table_number}` : "Nueva mesa"}
        </h2>

        <div className="flex flex-col gap-4">
          <Input
            label="Número de la mesa"
            name="tableNumber"
            type="number"
            min={1}
            max={999}
            step={1}
            inputMode="numeric"
            htmlFor="table-number"
            value={form.tableNumber}
            onChange={handleChange}
            error={errors.tableNumber}
          />

          <Input
            label="Capacidad (puestos)"
            name="capacity"
            type="number"
            min={1}
            max={MAX_CAPACITY}
            step={1}
            inputMode="numeric"
            htmlFor="table-capacity"
            value={form.capacity}
            onChange={handleChange}
            error={errors.capacity}
          />
        </div>

        {errors.form && (
          <p role="alert" className="text-small text-error">
            {errors.form}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="cancel" type="button" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>

          <Button variant="primary" type="submit" disabled={saving}>
            {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear mesa"}
          </Button>
        </div>
      </form>
    </div>,
    document.body
  );
}
