const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createBankAccount,
  getBankAccounts,
  createTransaction,
  getTransactions,
  deleteBankAccount,
} = require("../controllers/bankController");

router.post("/create", authMiddleware, createBankAccount);
router.get("/all", authMiddleware, getBankAccounts);
router.post("/transaction", authMiddleware, createTransaction);
router.get("/transactions", authMiddleware, getTransactions);
router.delete("/:id", authMiddleware, deleteBankAccount);

module.exports = router;
