const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let cart = [];

app.post('/cart', (req, res) => {
    cart.push(req.body);
    res.json({ message: "Added to cart", cart });
});

app.get('/cart', (req, res) => {
    const total = cart.reduce(
        (sum, item) => sum + Number(item.price), 0
    );
    res.json({ cart, total });
});

app.delete('/cart/:index', (req, res) => {
    cart.splice(req.params.index, 1);
    res.json({ message: "Removed", cart });
});

app.listen(3003, () =>
    console.log("Cart Service on port 3003"));