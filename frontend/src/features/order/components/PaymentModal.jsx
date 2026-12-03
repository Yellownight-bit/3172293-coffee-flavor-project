// Ventana de cobro de una orden
// - Accesible: role="dialog", aria-modal, título ligado, foco al abrir y Escape para cerrar.
// - Encabezado con el color de marca; el ícono de la derecha cambia según el método de pago.
// - En efectivo pide el monto recibido y muestra el cambio.
// - Con tarjeta o transferencia pide el proveedor y la referencia (nunca el número de la tarjeta).
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Banknote, CreditCard, ReceiptText, Smartphone } from "lucide-react";
import { Button, Input, Select } from "@/shared";
import {
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
  PAYMENT_FIELDS,
  PAYMENT_REFERENCE_REGEX,
  CASH,
} from "../constants/orderStatus";

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const METHOD_ICONS = {
  Efectivo: Banknote,
  Tarjeta: CreditCard,
  Transferencia: Smartphone,
};

const METHOD_BUTTON =
  "flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-small font-semibold transition-colors sm:text-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

export default function PaymentModal({ isOpen, order, saving, onClose, onConfirm }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  const [method, setMethod] = useState(CASH);
  const [received, setReceived] = useState("");
  const [provider, setProvider] = useState("");
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState({});

  const fields = PAYMENT_FIELDS[method];
  const MethodIcon = METHOD_ICONS[method];

  const total = Number(order?.total || 0);
  const receivedNumber = Number(received);
  const change = method === CASH && received !== "" ? receivedNumber - total : 0;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector("button")?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen || !order) return null;

  const handleMethodChange = (option) => {
    setMethod(option);
    setReceived("");
    setProvider("");
    setReference("");
    setErrors({});
  };

  const handleConfirm = () => {
    const newErrors = {};
    const cleanReference = reference.trim();

    if (method === CASH) {
      if (received === "" || receivedNumber < total) {
        newErrors.received = "El monto recibido debe cubrir el total.";
      }
    } else {
      if (!provider) {
        newErrors.provider = fields.providerError;
      }

      if (!PAYMENT_REFERENCE_REGEX.test(cleanReference)) {
        newErrors.reference = "Debe tener entre 4 y 30 letras, números o guiones.";
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    onConfirm({
      paymentMethod: method,
      amountReceived: method === CASH ? receivedNumber : total,
      paymentProvider: method === CASH ? undefined : provider,
      paymentReference: method === CASH ? undefined : cleanReference,
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-overlay/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-3xl bg-panel text-text-primary shadow-2xl"
      >
        {/* Encabezado visual */}
        <header className="relative shrink-0 bg-brand-strong text-on-brand">
          <div className="flex items-center gap-4 px-6 pb-10 pt-6">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-panel text-brand-strong"
            >
              <ReceiptText className="size-6" />
            </span>

            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="font-heading text-subtitle">
                Cobrar orden #{order.id}
              </h2>
              <p className="text-medium">Mesa {order.tableNumber}</p>
            </div>

            <MethodIcon
              aria-hidden="true"
              strokeWidth={1.5}
              className="hidden size-16 shrink-0 opacity-80 sm:block"
            />
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 400 24"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-6 w-full fill-current text-panel"
          >
            <path d="M0 24 V14 C80 0 160 0 240 10 S360 22 400 6 V24 Z" />
          </svg>
        </header>

        <div className="flex flex-col gap-6 px-6 pb-6 pt-2">
          <div className="flex items-center justify-between rounded-2xl border border-border-soft bg-panel-muted p-4">
            <span className="text-medium font-semibold text-text-secondary">Total a pagar</span>
            <span className="text-title font-heading text-brand-strong">{currency.format(total)}</span>
          </div>

          <div role="group" aria-label="Método de pago" className="flex gap-2">
            {PAYMENT_METHODS.map((option) => {
              const isActive = method === option;
              const Icon = METHOD_ICONS[option];

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleMethodChange(option)}
                  className={`${METHOD_BUTTON} ${
                    isActive
                      ? "bg-brand-strong text-on-brand"
                      : "border border-border bg-surface text-text-secondary hover:bg-brand-subtle"
                  }`}
                >
                  <Icon aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                  {option}
                </button>
              );
            })}
          </div>

          {method === CASH && (
            <div className="flex flex-col gap-3">
              <Input
                label="Monto recibido"
                name="amountReceived"
                type="number"
                min={total}
                step="any"
                inputMode="decimal"
                value={received}
                placeholder={String(total)}
                htmlFor="payment-amount-received"
                onChange={(e) => {
                  setReceived(e.target.value);
                  setErrors({});
                }}
                error={errors.received}
              />

              <p
                aria-live="polite"
                className="flex items-center justify-between text-medium text-text-secondary"
              >
                <span>Cambio</span>
                <span className="font-semibold text-text-primary">
                  {currency.format(change > 0 ? change : 0)}
                </span>
              </p>
            </div>
          )}

          {fields && (
            <div className="flex flex-col gap-4">
              <Select
                label={fields.provider}
                name="paymentProvider"
                value={provider}
                options={PAYMENT_PROVIDERS[method].map((option) => ({
                  value: option,
                  label: option,
                }))}
                onChange={(e) => {
                  setProvider(e.target.value);
                  setErrors((prev) => ({ ...prev, provider: "" }));
                }}
                error={errors.provider}
              />

              <Input
                label={fields.reference}
                name="paymentReference"
                value={reference}
                maxLength={30}
                autoComplete="off"
                placeholder="Ej. 123456"
                htmlFor="payment-reference"
                onChange={(e) => {
                  setReference(e.target.value);
                  setErrors((prev) => ({ ...prev, reference: "" }));
                }}
                error={errors.reference}
              />
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="cancel" type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>

            <Button variant="finish" type="button" onClick={handleConfirm} disabled={saving}>
              {saving ? "Registrando..." : "Registrar pago"}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
