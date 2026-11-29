// Generador de reportes Excel
// Recibe encabezados y filas ya listos y descarga el archivo.
// La hoja toma el nombre del módulo (Excel permite máximo 31 caracteres).
import * as XLSX from "xlsx";

export function generateExcelReport({
  sheetName = "Reporte",
  headers,
  rows,
  fileName = "reporte.xlsx",
}) {
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, fileName);
}