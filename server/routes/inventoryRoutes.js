const express = require("express");
const router = express.Router();

const {
  stockIn,
  stockOut,
  stockAdjustment,
  stockTransfer,
  getCurrentStock,
  getHistory,
  getLowStock
} = require("../controllers/inventoryController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/stock-in", authMiddleware, stockIn);
router.post("/stock-out", authMiddleware, stockOut);
router.post("/adjustment", authMiddleware, stockAdjustment);
router.post("/transfer", authMiddleware, stockTransfer);
router.get("/current", authMiddleware, getCurrentStock);
router.get("/history", authMiddleware, getHistory);
router.get("/low-stock", authMiddleware, getLowStock);

module.exports = router;
