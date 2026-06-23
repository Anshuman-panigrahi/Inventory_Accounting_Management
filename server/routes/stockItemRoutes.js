const express = require("express");
const router = express.Router();

const { createStockItem, getStockItems, deleteStockItem } = require("../controllers/stockItemController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createStockItem);
router.get("/", authMiddleware, getStockItems);
router.delete("/:id", authMiddleware, deleteStockItem);

module.exports = router;
