import { tableService } from "./table.service.js";
import { sendError } from "../../utils/sendError.js";

export const tableController = {
  async create(req, res) {
    try {
      const table = await tableService.createTable(req.body);

      return res.status(201).json({
        message: "Mesa creada correctamente",
        table,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible crear la mesa.");
    }
  },

  async getAll(req, res) {
    try {
      const tables = await tableService.getAllTables();

      return res.status(200).json(tables);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar las mesas.");
    }
  },

  async update(req, res) {
    try {
      const table = await tableService.updateTable(req.params.id, req.body);

      if (!table) {
        return res.status(404).json({ error: "Mesa no encontrada" });
      }

      return res.status(200).json({
        message: "Mesa actualizada correctamente",
        table,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible actualizar la mesa.");
    }
  },

  async updateStatus(req, res) {
    try {
      const table = await tableService.updateTableStatus(
        req.params.id,
        req.body.is_active
      );

      if (!table) {
        return res.status(404).json({ error: "Mesa no encontrada" });
      }

      return res.status(200).json({
        message: "Estado de la mesa actualizado correctamente",
        table,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible cambiar el estado de la mesa.");
    }
  },
};
