const express = require("express");
const router = express.Router();
const adjustmentController = require("../controllers/adjustmentController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/adjust", authMiddleware, adjustmentController.adjustStock);
router.get("/", authMiddleware, adjustmentController.getAdjustments);

module.exports = router;
