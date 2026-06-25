const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createEntry,
  getEntries,
  getBalance,
  deleteEntry,
} = require("../controllers/cashbookController");

router.post("/create", authMiddleware, createEntry);
router.get("/all", authMiddleware, getEntries);
router.get("/balance", authMiddleware, getBalance);
router.delete("/:id", authMiddleware, deleteEntry);

module.exports = router;
