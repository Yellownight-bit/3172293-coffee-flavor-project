import { tableRepository } from "./table.repository.js";
import { AppError } from "../../utils/AppError.js";

const MAX_TABLE_NUMBER = 999;
const MAX_CAPACITY = 12;

const isWholeNumber = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;

// Valida número y capacidad; devuelve los valores ya convertidos
const validateTableData = ({ tableNumber, capacity }) => {
  const number = Number(tableNumber);
  const seats = Number(capacity);

  if (!isWholeNumber(number, 1, MAX_TABLE_NUMBER)) {
    throw new AppError(`El número de la mesa debe estar entre 1 y ${MAX_TABLE_NUMBER}.`);
  }

  if (!isWholeNumber(seats, 1, MAX_CAPACITY)) {
    throw new AppError(`La capacidad debe estar entre 1 y ${MAX_CAPACITY} puestos.`);
  }

  return { tableNumber: number, capacity: seats };
};

export const tableService = {
  async createTable(data) {
    return await tableRepository.create(validateTableData(data));
  },

  async getAllTables() {
    return await tableRepository.findAll();
  },

  async getActiveTables() {
    return await tableRepository.findActive();
  },

  async updateTable(id, data) {
    const table = await tableRepository.findById(id);

    if (!table) {
      return null;
    }

    const values = validateTableData(data);

    if (
      values.tableNumber !== table.table_number &&
      (await tableRepository.hasActiveOrder(table.table_number))
    ) {
      throw new AppError(
        "No se puede cambiar el número: la mesa tiene una orden en curso.",
        409
      );
    }

    return await tableRepository.update(id, values);
  },

  async updateTableStatus(id, isActive) {
    const table = await tableRepository.findById(id);

    if (!table) {
      return null;
    }

    const active = isActive === true || isActive === "true";

    if (!active && (await tableRepository.hasActiveOrder(table.table_number))) {
      throw new AppError(
        "No se puede deshabilitar: la mesa tiene una orden en curso.",
        409
      );
    }

    return await tableRepository.updateStatus(id, active);
  },

  // Para las órdenes: la mesa debe existir y estar habilitada
  async ensureTableAvailable(tableNumber) {
    const table = await tableRepository.findByNumber(Number(tableNumber));

    if (!table || !table.is_active) {
      throw new AppError("La mesa seleccionada no existe o está deshabilitada.");
    }
  },
};
