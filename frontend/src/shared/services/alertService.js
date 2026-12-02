// Servicio de alertas
// Envuelve SweetAlert2 para que todas las alertas del sistema se vean y se comporten igual:
// - Colores: solo tokens. El diálogo (fondo, forma y textos) está en styles/alerts.css.
// - Botones con la misma forma que Button (M3): 40 px de alto, píldora y foco visible.
// - Confirmaciones peligrosas: el foco inicia en "Cancelar" para evitar acciones por error.
// - Los nombres exportados no cambian, así no hay que tocar las vistas que ya las usan.
import Swal from "sweetalert2";
import "@/styles/alerts.css";

// ================== ESTILOS DE BOTONES ==================
const BUTTON = `
  inline-flex h-10 items-center justify-center rounded-full px-6
  text-medium font-button transition-colors
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
  focus-visible:ring-offset-2 focus-visible:ring-offset-panel
`;

const BUTTONS = {
  brand: `${BUTTON} bg-brand text-on-brand hover:bg-brand-hover`,
  danger: `${BUTTON} bg-error text-on-brand hover:bg-error-hover`,
  cancel: `${BUTTON} border border-border bg-transparent text-text-secondary hover:bg-panel-muted`,
};

// Color del ícono según el tipo de alerta (tokens semánticos)
const ICON_COLORS = {
  success: "var(--semantic-success)",
  info: "var(--semantic-info)",
  question: "var(--semantic-info)",
  warning: "var(--semantic-warning)",
  error: "var(--semantic-error)",
};

// ================== BASE ==================
// Si recibe cancelButtonText, la alerta es de confirmación (dos botones).
// danger: botón de confirmar en color de error y foco inicial en "Cancelar".
function fireAlert({
  icon,
  title,
  text = "",
  confirmButtonText = "Aceptar",
  cancelButtonText,
  danger = false,
  timer,
}) {
  return Swal.fire({
    icon,
    iconColor: ICON_COLORS[icon],
    title,
    text,
    confirmButtonText,
    showCancelButton: Boolean(cancelButtonText),
    cancelButtonText,
    reverseButtons: true,
    focusCancel: danger,
    timer,
    timerProgressBar: Boolean(timer),
    buttonsStyling: false,
    customClass: {
      actions: "gap-2",
      confirmButton: danger ? BUTTONS.danger : BUTTONS.brand,
      cancelButton: BUTTONS.cancel,
    },
  });
}

// ================== AVISOS (un botón) ==================
export function showSuccessAlert({
  title = "Operación exitosa",
  text = "",
  confirmButtonText = "Aceptar",
  timer = 3000,
} = {}) {
  return fireAlert({ icon: "success", title, text, confirmButtonText, timer });
}

export function showInfoAlert({
  title = "Información",
  text = "",
  confirmButtonText = "Entendido",
} = {}) {
  return fireAlert({ icon: "info", title, text, confirmButtonText });
}

export function showOpsAlert({
  title = "Ops, hubo un error",
  text = "¡Ocurrió un fallo inesperado en el sistema!",
  confirmButtonText = "Entendido",
} = {}) {
  return fireAlert({ icon: "error", title, text, confirmButtonText });
}

// Error de validación o de guardado en cualquier formulario (no solo usuarios)
export function showUserErrorAlert({
  title = "No se pudo completar la acción",
  text = "Verifica que los campos estén correctos e inténtalo de nuevo.",
  confirmButtonText = "Intentar de nuevo",
} = {}) {
  return fireAlert({ icon: "error", title, text, confirmButtonText });
}

export function showSessionExpiredAlert({
  title = "Sesión cerrada",
  text = "Tu sesión se cerró automáticamente debido a un período de inactividad. Inicia sesión nuevamente para continuar.",
  confirmButtonText = "Aceptar",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText });
}

// ================== CONFIRMACIONES (dos botones) ==================
export function showConfirmDeleteAlert({
  title = "¿Estás seguro?",
  text = "Confirma que deseas eliminar este registro.",
  confirmButtonText = "Sí, eliminar",
  cancelButtonText = "No, cancelar",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText, cancelButtonText, danger: true });
}

export function showConfirmDeactivateAlert({
  title = "¿Estás seguro de desactivar?",
  text = "El registro dejará de estar activo en el sistema.",
  confirmButtonText = "Sí, desactivar",
  cancelButtonText = "No, cancelar",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText, cancelButtonText, danger: true });
}

export function showConfirmLogoutAlert({
  title = "¿Estás seguro de cerrar sesión?",
  text = "Se cerrará tu sesión actual y tendrás que iniciar sesión nuevamente para continuar.",
  confirmButtonText = "Sí, cerrar sesión",
  cancelButtonText = "No, permanecer aquí",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText, cancelButtonText, danger: true });
}

export function showConfirmDiscardAlert({
  title = "¿Deseas cancelar?",
  text = "Si realizas esta acción, no se guardarán los datos ingresados.",
  confirmButtonText = "Sí, cancelar",
  cancelButtonText = "Continuar",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText, cancelButtonText, danger: true });
}

export function showConfirmRemoveProductAlert({
  title = "¿Retirar este producto?",
  text = "El producto se quitará de la orden que estás creando.",
  confirmButtonText = "Sí, retirar",
  cancelButtonText = "No, mantener",
} = {}) {
  return fireAlert({ icon: "warning", title, text, confirmButtonText, cancelButtonText, danger: true });
}

// Confirmar un cambio de estado (no es destructivo: botón de marca, no de error)
export function showConfirmStatusAlert({
  title = "¿Cambiar el estado de la orden?",
  text = "El estado de la orden se actualizará.",
  confirmButtonText = "Sí, cambiar",
  cancelButtonText = "Cancelar",
} = {}) {
  return fireAlert({ icon: "question", title, text, confirmButtonText, cancelButtonText });
}

// Confirmación peligrosa que exige escribir un motivo (result.value trae el texto)
export function showReasonPromptAlert({
  title = "¿Confirmas esta acción?",
  text = "Escribe el motivo para continuar.",
  inputLabel = "Motivo",
  confirmButtonText = "Confirmar",
  cancelButtonText = "Volver",
} = {}) {
  return Swal.fire({
    icon: "warning",
    iconColor: ICON_COLORS.warning,
    title,
    text,
    input: "textarea",
    inputLabel,
    inputPlaceholder: "Escribe el motivo...",
    inputAttributes: { maxlength: "300", "aria-label": inputLabel },
    inputValidator: (value) =>
      value && value.trim().length >= 5
        ? undefined
        : "El motivo debe tener mínimo 5 caracteres.",
    confirmButtonText,
    showCancelButton: true,
    cancelButtonText,
    reverseButtons: true,
    focusCancel: true,
    buttonsStyling: false,
    customClass: {
      actions: "gap-2",
      input:
        "min-h-24 rounded-sm border border-border bg-panel text-body text-text-primary focus:border-focus-border focus:ring-1 focus:ring-focus-border",
      inputLabel: "text-small text-text-secondary",
      validationMessage: "text-small text-error",
      confirmButton: BUTTONS.danger,
      cancelButton: BUTTONS.cancel,
    },
  });
}