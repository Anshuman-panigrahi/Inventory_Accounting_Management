const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createPurchase,
  getPurchases,
  getPurchaseById,
  updatePurchase,
  deletePurchase
} = require("../controllers/purchaseController");

router.post("/create", authMiddleware, roleMiddleware("admin", "manager"), createPurchase);
router.get("/", authMiddleware, roleMiddleware("admin", "manager"), getPurchases);
router.get("/:id", authMiddleware, roleMiddleware("admin", "manager"), getPurchaseById);
router.put("/:id", authMiddleware, roleMiddleware("admin", "manager"), updatePurchase);
router.delete("/:id", authMiddleware, roleMiddleware("admin", "manager"), deletePurchase);

module.exports = router;
