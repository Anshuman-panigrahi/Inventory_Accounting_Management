const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createPurchase,
  getPurchases,
  getPurchaseById,
  updatePurchase,
  deletePurchase
} = require("../controllers/purchaseController");

router.post("/create", authMiddleware, createPurchase);
router.get("/", authMiddleware, getPurchases);
router.get("/:id", authMiddleware, getPurchaseById);
router.put("/:id", authMiddleware, updatePurchase);
router.delete("/:id", authMiddleware, deletePurchase);

module.exports = router;
