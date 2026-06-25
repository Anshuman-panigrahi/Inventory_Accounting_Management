const express = require("express");
const router = express.Router();

const {
  getSummary,
  getSalesChart,
  getTopProducts,
  getCustomerDashboard,
  getSupplierDashboard,
  getActivityDashboard
} = require("../controllers/dashboardController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/summary", authMiddleware, getSummary);
router.get("/sales-chart", authMiddleware, getSalesChart);
router.get("/top-products", authMiddleware, getTopProducts);
router.get("/customer/:id", authMiddleware, getCustomerDashboard);
router.get("/supplier/:id", authMiddleware, getSupplierDashboard);
router.get("/activity", authMiddleware, getActivityDashboard);

module.exports = router;
