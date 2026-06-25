const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, orderController.createOrder);
router.get("/", authMiddleware, orderController.getOrders);
router.get("/:id", authMiddleware, orderController.getOrderById);
router.put("/:id", authMiddleware, orderController.updateOrder);
router.post("/:id/cancel", authMiddleware, orderController.cancelOrder);
router.post("/:id/convert-to-invoice", authMiddleware, orderController.convertToInvoice);

module.exports = router;
