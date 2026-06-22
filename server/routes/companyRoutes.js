const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createCompany
} = require("../controllers/companyController");

router.post(
  "/create",
  authMiddleware,
  createCompany
);

module.exports = router;