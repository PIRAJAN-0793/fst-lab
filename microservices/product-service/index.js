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
    image: String
});

// CREATE
app.post('/products', upload.single('image'),
    async (req, res) => {
        const product = new Product({
            name: req.body.name,
            price: req.body.price,
            image: req.file.filename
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
            price: req.body.price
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

app.listen(3002, () =>
    console.log("Product Service on port 3002"));