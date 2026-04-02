const express = require('express');
const proxy = require('express-http-proxy');
const cors = require('cors');

const app = express();
app.use(cors());

app.use('/products', proxy('http://localhost:3002'));
app.use('/cart', proxy('http://localhost:3003'));
app.use('/uploads', proxy('http://localhost:3002'));

app.listen(3000, () =>
    console.log("API Gateway on port 3000"));
