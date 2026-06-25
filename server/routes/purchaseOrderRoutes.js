const express = require("express");
const router = express.Router();
const purchaseOrderController = require("../controllers/purchaseOrderController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, purchaseOrderController.createPurchaseOrder);
router.get("/", authMiddleware, purchaseOrderController.getPurchaseOrders);
router.get("/:id", authMiddleware, purchaseOrderController.getPurchaseOrderById);
router.post("/:id/approve", authMiddleware, purchaseOrderController.approvePurchaseOrder);
router.post("/:id/convert-to-purchase", authMiddleware, purchaseOrderController.convertToPurchase);

module.exports = router;
