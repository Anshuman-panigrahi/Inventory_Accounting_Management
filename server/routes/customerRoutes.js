const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createCustomer
} = require("../controllers/customerController");

router.post("/create", authMiddleware, createCustomer);

module.exports = router;