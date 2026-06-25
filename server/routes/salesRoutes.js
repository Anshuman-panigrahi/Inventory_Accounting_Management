const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createSale,
  getSales,
  getSaleById,
  updateSale,
  deleteSale
} = require("../controllers/salesController");

router.post("/create", authMiddleware, createSale);
router.get("/", authMiddleware, getSales);
router.get("/:id", authMiddleware, getSaleById);
router.put("/:id", authMiddleware, updateSale);
router.delete("/:id", authMiddleware, deleteSale);

module.exports = router;
