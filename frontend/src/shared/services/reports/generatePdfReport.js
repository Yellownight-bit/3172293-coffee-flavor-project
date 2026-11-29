// Generador de reportes PDF
// Recibe encabezados y filas ya listos y descarga el archivo.
// El título lo envía cada módulo ("Reporte de productos", "Reporte de órdenes"...).
// El color del encabezado sale del token de marca, así cambia si cambia la paleta.
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Lee un token de color de tokens.css (jsPDF no entiende variables CSS)
const getTokenColor = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined;

export function generatePdfReport({
  title = "Reporte",
  headers,
  rows,
  fileName = "reporte.pdf",
}) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(title, 14, 20);

  autoTable(doc, {
    startY: 30,
    head: [headers],
    body: rows,
    theme: "grid",
    headStyles: {
      fillColor: getTokenColor("--color-primary-950"),
      textColor: 255,
      fontSize: 11,
    },
    styles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
  });

  doc.save(fileName);
}