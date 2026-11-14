
const Product = require("../models/Product");

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Create Product
exports.createProduct = asyncHandler(async (req, res) => {
    const product = await Product.create(req.body);
    res.status(201).json(product);
});

// Get All Products with Filter, Sort and Pagination
exports.getProducts = asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.category) {
        filter.category = req.query.category;
    }

    const sort = req.query.sort || "name";
    const order = req.query.order === "desc" ? -1 : 1;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
        .sort({ [sort]: order })
        .skip(skip)
        .limit(limit);

    res.json(products);
});

// Get Single Product
exports.getProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// Update Product
exports.updateProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// Delete Product
exports.deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json({ message: "Product deleted" });
});

// Low Stock Report
exports.lowStockReport = asyncHandler(async (req, res) => {
    const products = await Product.find({
        $expr: { $lte: ["$quantity", "$reorderLevel"] }
    });

    res.json(products);
});

// Category Summary
exports.categorySummary = asyncHandler(async (req, res) => {
    const summary = await Product.aggregate([
        {
            $group: {
                _id: "$category",
                totalQuantity: { $sum: "$quantity" },
                totalValue: {
                    $sum: { $multiply: ["$price", "$quantity"] }
                }
            }
        }
    ]);

    res.json(summary);
});

// Stock Adjustment
exports.adjustStock = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    const adjustment = Number(req.body.adjustment);

    if (!Number.isFinite(adjustment) || adjustment === 0) {
        return res.status(400).json({
            message: "Enter a valid adjustment"
        });
    }

    if (product.quantity + adjustment < 0) {
        return res.status(400).json({
            message: "Insufficient stock"
        });
    }

    product.quantity += adjustment;
    await product.save();

    res.json({
        message: "Stock updated successfully",
        product
    });
});