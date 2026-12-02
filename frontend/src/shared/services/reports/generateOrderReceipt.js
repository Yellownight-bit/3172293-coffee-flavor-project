// Recibo de pago de una orden en PDF (tamaño tirilla, 80 mm de ancho)
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const getTokenColor = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined;

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const formatMoney = (value) => currency.format(Number(value) || 0);

export function generateOrderReceipt({
  id,
  tableNumber,
  waiter,
  dishes = [],
  total,
  paymentMethod,
  amountReceived,
  changeGiven,
  paidAt,
}) {
  const doc = new jsPDF({ unit: "mm", format: [80, 200] });
  const center = 40;
  let y = 10;

  doc.setFontSize(14);
  doc.text("Coffee Flavor", center, y, { align: "center" });

  y += 6;
  doc.setFontSize(9);
  doc.text("Recibo de pago", center, y, { align: "center" });

  y += 8;
  doc.setFontSize(8);
  doc.text(`Orden #${id} · Mesa ${tableNumber}`, 6, y);
  y += 4;
  doc.text(`Mesero: ${waiter || "Sin asignar"}`, 6, y);
  y += 4;
  doc.text(
    `Fecha: ${paidAt ? new Date(paidAt).toLocaleString("es-CO") : new Date().toLocaleString("es-CO")}`,
    6,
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
    headStyles: { fontStyle: "bold", textColor: getTokenColor("--color-primary-950") },
    columnStyles: { 1: { halign: "center" }, 2: { halign: "right" } },
    margin: { left: 6, right: 6 },
  });

  y = doc.lastAutoTable.finalY + 6;

  const line = (label, value, bold = false) => {
    doc.setFont(undefined, bold ? "bold" : "normal");
    doc.text(label, 6, y);
    doc.text(value, 74, y, { align: "right" });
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

  y += 4;
  doc.setFont(undefined, "normal");
  doc.text("Gracias por su visita", center, y, { align: "center" });

  doc.save(`recibo-orden-${id}.pdf`);
}
