const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createIncome,
  getIncomes,
  deleteIncome,
} = require("../controllers/incomeController");

router.post("/create", authMiddleware, createIncome);
router.get("/all", authMiddleware, getIncomes);
router.delete("/:id", authMiddleware, deleteIncome);

module.exports = router;
