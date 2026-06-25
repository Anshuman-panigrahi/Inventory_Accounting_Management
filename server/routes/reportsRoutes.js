const express = require("express");
const router = express.Router();

const {
  getSalesReport,
  getPurchaseReport,
  getInventoryReport,
  getCustomerReport,
  getSupplierReport,
  getLedgerReport
} = require("../controllers/reportsController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/sales", authMiddleware, getSalesReport);
router.get("/purchase", authMiddleware, getPurchaseReport);
router.get("/inventory", authMiddleware, getInventoryReport);
router.get("/customer", authMiddleware, getCustomerReport);
router.get("/supplier", authMiddleware, getSupplierReport);
router.get("/ledger", authMiddleware, getLedgerReport);

module.exports = router;
