
const express = require("express");
const router = express.Router();
const validation = require("../middleware/validation");

const {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    lowStockReport,
    categorySummary,
    adjustStock
} = require("../controllers/productController");

// Create Product
router.post("/", validation, createProduct);

// Get All Products
router.get("/", getProducts);

// Low Stock Report
router.get("/low-stock", lowStockReport);

// Category Summary
router.get("/category-summary", categorySummary);

// Adjust Stock
router.patch("/:id/stock", adjustStock);

// Get Product by ID
router.get("/:id", getProduct);

// Update Product
router.put("/:id", validation, updateProduct);

// Delete Product
router.delete("/:id", deleteProduct);

module.exports = router;
