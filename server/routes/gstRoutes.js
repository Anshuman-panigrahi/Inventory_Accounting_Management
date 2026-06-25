const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getGSTSummary,
  getGSTReport,
} = require("../controllers/gstController");

router.get("/summary", authMiddleware, getGSTSummary);
router.get("/report", authMiddleware, getGSTReport);

module.exports = router;
