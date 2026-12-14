
import { productService } from "./product.service.js";
import { sendError } from "../../utils/sendError.js";

export const productController = {
  async create(req, res) {
    try {
      const productImage = req.files?.[0]
        ? `/uploads/products/${req.files[0].filename}`
        : null;

      const product = await productService.createProduct({
        ...req.body,
        productImage,
      });

      return res.status(201).json({
        message: "Producto creado correctamente",
        productId: product.id,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible crear el producto.");
    }
  },

  async getAll(req, res) {
    try {
      const products = await productService.getAllProducts();

      return res.status(200).json(products);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar los productos.");
    }
  },

  async getMenu(req, res) {
    try {
      const products = await productService.getMenuProducts();

      return res.status(200).json(products);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar el menú.");
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      const productImage = req.files?.[0]
        ? `/uploads/products/${req.files[0].filename}`
        : null;

      const product = await productService.updateProduct(id, {
        ...req.body,
        productImage,
      });

      if (!product) {
        return res.status(404).json({
          error: "Producto no encontrado",
        });
      }

      return res.status(200).json({
        message: "Producto actualizado correctamente",
        product,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible actualizar el producto.");
    }
  },
};
