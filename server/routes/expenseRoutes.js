const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createExpense,
  getExpenses,
  deleteExpense,
} = require("../controllers/expenseController");

router.post("/create", authMiddleware, createExpense);
router.get("/all", authMiddleware, getExpenses);
router.delete("/:id", authMiddleware, deleteExpense);

module.exports = router;
