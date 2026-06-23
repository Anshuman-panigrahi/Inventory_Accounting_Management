const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const companyRoutes = require("./routes/companyRoutes");
const customerRoutes = require("./routes/customerRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const stockGroupRoutes = require("./routes/stockGroupRoutes");
const stockItemRoutes = require("./routes/stockItemRoutes");
const unitRoutes = require("./routes/unitRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/supplier", supplierRoutes);
app.use("/api/stockgroup", stockGroupRoutes);
app.use("/api/stockitem", stockItemRoutes);
app.use("/api/unit", unitRoutes);

app.get("/", (req, res) => {
    res.send("SmartERP Backend Running...");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});