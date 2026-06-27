const express = require("express");
const router = express.Router();

const {
  createInvoice,
  getInvoices,
  getNextNumber,
  getInvoiceById,
  updateInvoice,
  deleteInvoice
} = require("../controllers/invoiceController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createInvoice);
router.get("/", authMiddleware, getInvoices);
router.get("/next-number", authMiddleware, getNextNumber);
router.get("/:id", authMiddleware, getInvoiceById);
router.put("/:id", authMiddleware, updateInvoice);
router.delete("/:id", authMiddleware, deleteInvoice);

module.exports = router;
