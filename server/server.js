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
const salesRoutes = require("./routes/salesRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const gstRoutes = require("./routes/gstRoutes");
const bankRoutes = require("./routes/bankRoutes");
const cashbookRoutes = require("./routes/cashbookRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const incomeRoutes = require("./routes/incomeRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const reportsRoutes = require("./routes/reportsRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const financialRoutes = require("./routes/financialRoutes");
const backupRoutes = require("./routes/backupRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// New routes imports
const orderRoutes = require("./routes/orderRoutes");
const purchaseOrderRoutes = require("./routes/purchaseOrderRoutes");
const challanRoutes = require("./routes/challanRoutes");
const quotationRoutes = require("./routes/quotationRoutes");
const noteRoutes = require("./routes/noteRoutes");
const warehouseRoutes = require("./routes/warehouseRoutes");
const adjustmentRoutes = require("./routes/adjustmentRoutes");
const valuationRoutes = require("./routes/valuationRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const docsRoutes = require("./routes/docsRoutes");
const searchRoutes = require("./routes/searchRoutes");

const rateLimiter = require("./middleware/rateLimit");
const errorHandler = require("./middleware/errorMiddleware");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Apply global rate limiting (max 200 requests per minute per IP)
app.use(rateLimiter({ max: 200 }));

// Static files serving for uploads
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/supplier", supplierRoutes);
app.use("/api/stockgroup", stockGroupRoutes);
app.use("/api/stockitem", stockItemRoutes);
app.use("/api/unit", unitRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/purchase", purchaseRoutes);
app.use("/api/gst", gstRoutes);
app.use("/api/bank", bankRoutes);
app.use("/api/cashbook", cashbookRoutes);
app.use("/api/expense", expenseRoutes);
app.use("/api/income", incomeRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/invoice", invoiceRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/financial", financialRoutes);
app.use("/api/backup", backupRoutes);
app.use("/api/notifications", notificationRoutes);

// New API mounts
app.use("/api/order", orderRoutes);
app.use("/api/purchase-order", purchaseOrderRoutes);
app.use("/api/challan", challanRoutes);
app.use("/api/quotation", quotationRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/warehouse", warehouseRoutes);
app.use("/api/inventory/adjust", adjustmentRoutes);
app.use("/api/inventory/valuation", valuationRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/docs", docsRoutes);
app.use("/api/search", searchRoutes);

app.get("/", (req, res) => {
    res.send("SmartERP Backend Running...");
});

// Centralized Error Handler (must be registered last)
app.use(errorHandler);

app.listen(5000, () => {
    console.log("Server running on port 5000");
});