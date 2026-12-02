
import { inventoryService } from "./inventory.service.js";
import { sendError } from "../../utils/sendError.js";

export const inventoryController = {
  async create(req, res) {
    try {
      const productImage = req.files?.[0]
        ? `/uploads/inventory/${req.files[0].filename}`
        : null;

      const inventory = await inventoryService.createInventory({
        ...req.body,
        productImage,
      });

      return res.status(201).json({
        message: "Producto registrado correctamente en el inventario",
        inventoryId: inventory.id,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible registrar la entrada.");
    }
  },

  async getAll(req, res) {
    try {
      const inventory = await inventoryService.getAllInventory();

      return res.status(200).json(inventory);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar el inventario.");
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      const productImage = req.files?.[0]
        ? `/uploads/inventory/${req.files[0].filename}`
        : null;

      const updatedInventory = await inventoryService.updateInventory(
        id,
        {
          ...req.body,
          productImage,
        }
      );

      if (!updatedInventory) {
        return res.status(404).json({
          error: "Registro de inventario no encontrado",
        });
      }

      return res.status(200).json({
        message: "Inventario actualizado correctamente",
        inventory: updatedInventory,
      });
    } catch (error) {
      return sendError(res, error, "No fue posible actualizar la entrada.");
    }
  },
};
