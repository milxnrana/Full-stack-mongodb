// ecommerceCatalog.js

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerceDB';

app.use(express.json());

// --------------------
// Product Schema & Model
// --------------------
const VariantSchema = new mongoose.Schema({
    color: { type: String, required: true },
    size: { type: String },
    storage: { type: String },
    stock: { type: Number, required: true, min: 0 }
}, { _id: false });

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    variants: { type: [VariantSchema], default: [] }
}, { timestamps: true });

const Product = mongoose.model('Product', ProductSchema);

// --------------------
// Controller Functions
// --------------------

// CREATE a new product
const createProduct = async (req, res) => {
    try {
        const product = new Product(req.body);
        const savedProduct = await product.save();
        res.status(201).json(savedProduct);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// READ all products
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// READ products by category
const getProductsByCategory = async (req, res) => {
    try {
        const products = await Product.find({ category: req.params.category });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// READ product with only name and variants (projection)
const getProductVariants = async (req, res) => {
    try {
        const products = await Product.find({}, { name: 1, variants: 1, _id: 0 });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// UPDATE stock of a specific variant
const updateVariantStock = async (req, res) => {
    try {
        const { productName, color, size, stock } = req.body;
        const updated = await Product.updateOne(
            { name: productName, "variants.color": color, "variants.size": size },
            { $set: { "variants.$.stock": stock } }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// ADD a new variant
const addVariant = async (req, res) => {
    try {
        const { productName, variant } = req.body;
        const updated = await Product.updateOne(
            { name: productName },
            { $push: { variants: variant } }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// REMOVE a variant
const removeVariant = async (req, res) => {
    try {
        const { productName, color, size } = req.body;
        const updated = await Product.updateOne(
            { name: productName },
            { $pull: { variants: { color, size } } }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// DELETE a product
const deleteProduct = async (req, res) => {
    try {
        const deleted = await Product.deleteOne({ name: req.params.name });
        res.json({ message: 'Product deleted', result: deleted });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// --------------------
// Routes
// --------------------
app.post('/api/products', createProduct);
app.get('/api/products', getAllProducts);
app.get('/api/products/category/:category', getProductsByCategory);
app.get('/api/products/variants', getProductVariants);
app.put('/api/products/variant/stock', updateVariantStock);
app.put('/api/products/variant/add', addVariant);
app.put('/api/products/variant/remove', removeVariant);
app.delete('/api/products/:name', deleteProduct);

// Root route
app.get('/', (req, res) => {
    res.send('<h1>E-Commerce Catalog API is Running!</h1><p>Use /api/products for CRUD operations.</p>');
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found. Check your URL.' });
});

// --------------------
// MongoDB Connection & Start Server
// --------------------
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB successfully.');
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
        });
    })
    .catch(err => console.error('❌ MongoDB connection error:', err.message));
