const express = require("express");
const router = express.Router();
const valuationController = require("../controllers/valuationController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/report", authMiddleware, valuationController.getValuationReport);

module.exports = router;
