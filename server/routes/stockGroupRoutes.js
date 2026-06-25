const express = require("express");
const router = express.Router();

const { createStockGroup, getStockGroups, deleteStockGroup } = require("../controllers/stockGroupController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createStockGroup);
router.get("/", authMiddleware, getStockGroups);
router.delete("/:id", authMiddleware, deleteStockGroup);

module.exports = router;
