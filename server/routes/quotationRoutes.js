const express = require("express");
const router = express.Router();
const quotationController = require("../controllers/quotationController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, quotationController.createQuotation);
router.get("/", authMiddleware, quotationController.getQuotations);
router.get("/:id", authMiddleware, quotationController.getQuotationById);
router.post("/:id/convert-to-order", authMiddleware, quotationController.convertToOrder);

module.exports = router;
