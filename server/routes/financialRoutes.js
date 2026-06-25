const express = require("express");
const router = express.Router();

const {
  getTrialBalance,
  getProfitLoss,
  getBalanceSheet,
  getCashFlow,
  getLedgerStatement
} = require("../controllers/financialController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/trial-balance", authMiddleware, getTrialBalance);
router.get("/profit-loss", authMiddleware, getProfitLoss);
router.get("/balance-sheet", authMiddleware, getBalanceSheet);
router.get("/cash-flow", authMiddleware, getCashFlow);
router.get("/ledger-statement", authMiddleware, getLedgerStatement);

module.exports = router;
