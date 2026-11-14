const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());

// Product Routes
app.use("/api/products", require("./routes/productRoutes"));

// Error Handler
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected");

        app.listen(process.env.PORT, () => {
            console.log("Server running on port " + process.env.PORT);
        });
    })
    .catch(err => console.log(err));