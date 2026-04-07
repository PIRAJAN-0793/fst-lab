const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null,
        Date.now() + path.extname(file.originalname)
    )
});
const upload = multer({ storage });

mongoose.connect('mongodb://localhost/productdb');

const Product = mongoose.model('Product', {
    name: String,
    price: Number,
    image: String,
    stock: { type: Number, default: 0 }
});

// CREATE
app.post('/products', upload.single('image'),
    async (req, res) => {
        const product = new Product({
            name: req.body.name,
            price: req.body.price,
            image: req.file.filename,
            stock: req.body.stock || 0
        });
        await product.save();
        res.json(product);
});

// READ
app.get('/products', async (req, res) => {
    res.json(await Product.find());
});

// UPDATE
app.put('/products/:id', upload.single('image'),
    async (req, res) => {
        const update = {
            name: req.body.name,
            price: req.body.price,
            stock: req.body.stock
        };
        if (req.file) update.image = req.file.filename;
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            update,
            { new: true }
        );
        res.json(product);
});

// DELETE
app.delete('/products/:id', async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted!" });
});

// DECREASE STOCK
app.put('/products/:id/stock', async (req, res) => {
    const { quantity } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    const newStock = product.stock - quantity;
    if (newStock < 0) {
        return res.status(400).json({ message: "Insufficient stock" });
    }
    product.stock = newStock;
    await product.save();
    res.json(product);
});

app.listen(3002, () =>
    console.log("Product Service on port 3002"));