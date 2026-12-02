
import { supplierService } from "./supplier.service.js";
import { sendError } from "../../utils/sendError.js";

export const supplierController = {
  async create(req, res) {
    try {
      const supplierImage = req.files?.[0]
        ? `/uploads/suppliers/${req.files[0].filename}`
        : null;

      const supplier = await supplierService.createSupplier({
        ...req.body,
        supplierImage,
      });

      return res.status(201).json({
        message: "Proveedor creado correctamente",
        supplierId: supplier.id,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible crear el proveedor.");
    }
  },

  async getAll(req, res) {
    try {
      const suppliers = await supplierService.getAllSuppliers();

      return res.status(200).json(suppliers);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar los proveedores.");
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      const supplierImage = req.files?.[0]
        ? `/uploads/suppliers/${req.files[0].filename}`
        : null;

      const updatedSupplier = await supplierService.updateSupplier(id, {
        ...req.body,
        supplierImage,
      });

      if (!updatedSupplier) {
        return res.status(404).json({
          error: "Proveedor no encontrado",
        });
      }

      return res.status(200).json({
        message: "Proveedor actualizado correctamente",
        supplier: updatedSupplier,
      });
    } catch (error) {
      return sendError(res, error, "No fue posible actualizar el proveedor.");
    }
  },

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { is_active } = req.body;

      const updatedSupplier = await supplierService.updateSupplierStatus(
        id,
        is_active
      );

      if (!updatedSupplier) {
        return res.status(404).json({
          error: "Proveedor no encontrado",
        });
      }

      return res.status(200).json({
        message: "Estado del proveedor actualizado",
        supplier: updatedSupplier,
      });
    } catch (error) {
      return sendError(res, error, "No fue posible cambiar el estado del proveedor.");
    }
  },
};
