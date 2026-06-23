const express = require("express");
const router = express.Router();

const { createStockGroup, getStockGroups } = require("../controllers/stockGroupController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createStockGroup);
router.get("/", authMiddleware, getStockGroups);

module.exports = router;
