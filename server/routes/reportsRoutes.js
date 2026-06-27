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
const roleMiddleware = require("../middleware/roleMiddleware");

router.get("/sales", authMiddleware, roleMiddleware("admin"), getSalesReport);
router.get("/purchase", authMiddleware, roleMiddleware("admin"), getPurchaseReport);
router.get("/inventory", authMiddleware, roleMiddleware("admin"), getInventoryReport);
router.get("/customer", authMiddleware, roleMiddleware("admin"), getCustomerReport);
router.get("/supplier", authMiddleware, roleMiddleware("admin"), getSupplierReport);
router.get("/ledger", authMiddleware, roleMiddleware("admin"), getLedgerReport);

module.exports = router;
