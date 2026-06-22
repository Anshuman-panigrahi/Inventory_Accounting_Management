const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createSupplier
} = require("../controllers/supplierController");

router.post("/create", authMiddleware, createSupplier);

module.exports = router;
