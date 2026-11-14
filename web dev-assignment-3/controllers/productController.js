
const Product = require("../models/Product");

// Create Product
exports.createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        next(err);
    }
};

// Get All Products
exports.getProducts = async (req, res, next) => {
    try {
        let filter = {};

        if (req.query.category) {
            filter.category = req.query.category;
        }

        let sort = req.query.sort || "name";
        let order = req.query.order === "desc" ? -1 : 1;

        let page = Number(req.query.page) || 1;
        let limit = Number(req.query.limit) || 10;

        const products = await Product.find(filter)
            .sort({ [sort]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json(products);
    } catch (err) {
        next(err);
    }
};

// Get Product by ID
exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send("Product Not Found");
        }

        res.status(200).json(product);
    } catch (err) {
        next(err);
    }
};

// Update Product
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: "after", runValidators: true }
        );

        if (!product) {
            return res.status(404).send("Product Not Found");
        }

        res.status(200).json(product);
    } catch (err) {
        next(err);
    }
};

// Delete Product
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).send("Product Not Found");
        }

        res.status(200).send("Product Deleted Successfully");
    } catch (err) {
        next(err);
    }
};

// Low Stock Report
exports.lowStockReport = async (req, res, next) => {
    try {
        const products = await Product.find({
            $expr: { $lte: ["$quantity", "$reorderLevel"] }
        });

        res.status(200).json(products);
    } catch (err) {
        next(err);
    }
};

// Category Summary
exports.categorySummary = async (req, res, next) => {
    try {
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

        res.status(200).json(summary);
    } catch (err) {
        next(err);
    }
};

// Stock Adjustment
exports.adjustStock = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send("Product Not Found");
        }

        let adjustment = Number(req.body.adjustment);

        if (!Number.isFinite(adjustment) || adjustment === 0) {
            return res.status(400).send("Enter a valid adjustment");
        }

        if (product.quantity + adjustment < 0) {
            return res.status(400).send("Insufficient Stock");
        }

        product.quantity = product.quantity + adjustment;

        await product.save();

        res.status(200).json({
            message: "Stock Updated Successfully",
            product: product
        });
    } catch (err) {
        next(err);
    }
};
