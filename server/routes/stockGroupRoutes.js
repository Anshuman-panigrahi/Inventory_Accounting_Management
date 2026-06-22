const express = require("express");
const router = express.Router();

const { createStockGroup } = require("../controllers/stockGroupController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createStockGroup);

module.exports = router;
