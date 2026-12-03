// Recibo de pago de una orden en PDF (tamaño tirilla, 80 mm de ancho)
// - El alto se ajusta al contenido: primero se dibuja en una hoja larga para medir
//   y luego se arma el recibo con el alto justo (no sobra papel ni se corta el total).
// - Se puede descargar o mandar directo a imprimir.
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PAGE_WIDTH = 80;
const MARGIN = 6;
const DRAFT_HEIGHT = 5000; // Alto de la hoja de medición (el máximo de un PDF es 5080 mm)
const MIN_HEIGHT = 100;

const getTokenColor = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined;

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const formatMoney = (value) => currency.format(Number(value) || 0);

// Rótulos de los datos de tarjeta o transferencia
const PROVIDER_LABELS = {
  Tarjeta: { provider: "Franquicia", reference: "Aprobación" },
  Transferencia: { provider: "Banco o app", reference: "Referencia" },
};

// Dibuja el recibo y devuelve hasta dónde llegó el contenido (en mm)
function drawReceipt(doc, {
  id,
  tableNumber,
  waiter,
  dishes = [],
  total,
  paymentMethod,
  amountReceived,
  changeGiven,
  paymentProvider,
  paymentReference,
  paidAt,
}) {
  const center = PAGE_WIDTH / 2;
  const right = PAGE_WIDTH - MARGIN;
  let y = 10;

  doc.setFontSize(14);
  doc.text("Coffee Flavor", center, y, { align: "center" });

  y += 6;
  doc.setFontSize(9);
  doc.text("Recibo de pago", center, y, { align: "center" });

  y += 8;
  doc.setFontSize(8);
  doc.text(`Orden #${id} · Mesa ${tableNumber}`, MARGIN, y);
  y += 4;
  doc.text(`Mesero: ${waiter || "Sin asignar"}`, MARGIN, y);
  y += 4;
  doc.text(
    `Fecha: ${paidAt ? new Date(paidAt).toLocaleString("es-CO") : new Date().toLocaleString("es-CO")}`,
    MARGIN,
    y
  );

  autoTable(doc, {
    startY: y + 3,
    head: [["Producto", "Cant.", "Subtotal"]],
    body: dishes.map((dish) => [
      dish.productName || `Producto #${dish.productId}`,
      String(dish.quantity),
      formatMoney(dish.subtotal),
    ]),
    theme: "plain",
    styles: { fontSize: 7, cellPadding: 1 },
    headStyles: { fontStyle: "bold", textColor: getTokenColor("--color-primary-800") },
    columnStyles: { 1: { halign: "center" }, 2: { halign: "right" } },
    margin: { left: MARGIN, right: MARGIN },
  });

  y = doc.lastAutoTable.finalY + 6;

  const line = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, MARGIN, y);
    doc.text(value, right, y, { align: "right" });
    y += 5;
  };

  doc.setFontSize(9);
  line("Total", formatMoney(total), true);
  doc.setFontSize(8);
  line("Método de pago", paymentMethod || "-");

  if (paymentMethod === "Efectivo") {
    line("Recibido", formatMoney(amountReceived));
    line("Cambio", formatMoney(changeGiven));
  }

  const labels = PROVIDER_LABELS[paymentMethod];

  if (labels && paymentProvider) {
    line(labels.provider, paymentProvider);
    line(labels.reference, paymentReference || "-");
  }

  y += 4;
  doc.setFont(undefined, "normal");
  doc.text("Gracias por su visita", center, y, { align: "center" });

  return y;
}

function buildReceipt(order) {
  const draft = new jsPDF({ unit: "mm", format: [PAGE_WIDTH, DRAFT_HEIGHT] });
  const height = Math.max(drawReceipt(draft, order) + 10, MIN_HEIGHT);

  const doc = new jsPDF({ unit: "mm", format: [PAGE_WIDTH, height] });
  drawReceipt(doc, order);

  return doc;
}

export function generateOrderReceipt(order) {
  buildReceipt(order).save(`recibo-orden-${order.id}.pdf`);
}

// Abre la ventana de impresión con el recibo, sin descargar el archivo
export function printOrderReceipt(order) {
  const url = buildReceipt(order).output("bloburl");
  const frame = document.createElement("iframe");

  frame.className = "fixed bottom-0 right-0 size-0 border-0";
  frame.title = `Recibo de la orden ${order.id}`;
  frame.src = url;

  frame.onload = () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      // Si el navegador no deja imprimir desde el marco, se abre el recibo en otra pestaña
      window.open(url, "_blank", "noopener");
    }
  };

  document.body.appendChild(frame);

  // El marco se quita cuando ya no hace falta
  setTimeout(() => {
    frame.remove();
    URL.revokeObjectURL(url);
  }, 60000);
}
