const express = require("express");
const router = express.Router();
const noteController = require("../controllers/noteController");
const authMiddleware = require("../middleware/authMiddleware");

// Credit Notes
router.post("/credit/create", authMiddleware, noteController.createCreditNote);
router.get("/credit", authMiddleware, noteController.getCreditNotes);

// Debit Notes
router.post("/debit/create", authMiddleware, noteController.createDebitNote);
router.get("/debit", authMiddleware, noteController.getDebitNotes);

module.exports = router;
