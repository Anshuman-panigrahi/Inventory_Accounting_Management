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
const roleMiddleware = require("../middleware/roleMiddleware");

router.get("/trial-balance", authMiddleware, roleMiddleware("admin"), getTrialBalance);
router.get("/profit-loss", authMiddleware, roleMiddleware("admin"), getProfitLoss);
router.get("/balance-sheet", authMiddleware, roleMiddleware("admin"), getBalanceSheet);
router.get("/cash-flow", authMiddleware, roleMiddleware("admin"), getCashFlow);
router.get("/ledger-statement", authMiddleware, roleMiddleware("admin"), getLedgerStatement);

module.exports = router;
