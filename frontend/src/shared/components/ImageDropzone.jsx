// Componente ImageDropzone

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import Button from "./Button";
import { API_URL } from "@/features/config";

const isFile = (item) => typeof File !== "undefined" && item instanceof File;

// Las imágenes guardadas vienen como ruta del backend ("/uploads/..."): se arma la URL completa
const getImageUrl = (item) => {
  if (item.startsWith("http")) return item;
  const serverUrl = API_URL.replace(/\/api\/?$/, "");
  return `${serverUrl}${item.startsWith("/") ? item : `/${item}`}`;
};

export default function ImageDropzone({
  label = "Imagen",
  value = [],
  onChange,
  accept = "image/jpeg,image/png,image/webp",
  hint = "JPG, PNG o WEBP · máximo 10 MB",
  error,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const titleId = useId();
  const hintId = useId();
  const errorId = useId();

  const current = value[0] ?? null;

  // Vista previa local de la imagen nueva (se libera al cambiar)
  const preview = useMemo(
    () => (isFile(current) ? URL.createObjectURL(current) : null),
    [current]
  );

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const src = current ? (isFile(current) ? preview : getImageUrl(current)) : null;

  const openPicker = () => inputRef.current?.click();

  const handleFiles = (files) => {
    const file = files?.[0];

    if (file && file.type.startsWith("image/")) {
      onChange([file]);
    }

    // Permite volver a elegir el mismo archivo
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const describedBy = error ? `${hintId} ${errorId}` : hintId;

  return (
    <div
      className="flex flex-col gap-3"
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <p id={titleId} className="text-medium font-semibold text-text-primary">
        {label}
      </p>

      {src ? (
        <>
          {/* Vista previa */}
          <div
            className={`overflow-hidden rounded-xl border-2 bg-panel-muted transition-colors ${
              isDragging ? "border-dashed border-brand" : "border-border-soft"
            }`}
          >
            <img
              src={src}
              alt={`Vista previa: ${label}`}
              className="aspect-4/3 w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={openPicker}
              aria-describedby={describedBy}
              className="gap-2"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Cambiar imagen
            </Button>

            <Button
              variant="cancel"
              size="sm"
              type="button"
              onClick={() => onChange([])}
              className="gap-2"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Quitar
            </Button>
          </div>
        </>
      ) : (
        /* Zona para soltar o buscar */
        <button
          type="button"
          onClick={openPicker}
          aria-labelledby={titleId}
          aria-describedby={describedBy}
          className={`
            flex aspect-4/3 w-full flex-col items-center justify-center gap-3
            rounded-xl border-2 border-dashed px-6 text-center transition-colors
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
            ${
              isDragging
                ? "border-brand bg-brand-subtle"
                : error
                  ? "border-error bg-panel-muted"
                  : "border-border-strong bg-panel-muted hover:border-brand"
            }
          `}
        >
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-strong"
          >
            <ImagePlus className="size-7" />
          </span>

          <span className="text-medium font-semibold text-text-primary">
            {isDragging ? "Suelta la imagen aquí" : "Arrastra la imagen aquí"}
          </span>

          <span className="text-small text-text-secondary">
            o <span className="font-semibold text-brand">haz clic para buscarla</span>
          </span>
        </button>
      )}

      <p id={hintId} className="text-small text-text-secondary">
        {hint}
      </p>

      {error && (
        <p id={errorId} role="alert" className="text-small text-error">
          {error}
        </p>
      )}

      {/* Input nativo oculto: lo abre el botón */}
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}