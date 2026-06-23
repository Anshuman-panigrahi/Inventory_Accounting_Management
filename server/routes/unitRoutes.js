const express = require("express");
const router = express.Router();

const { createUnit, getUnits } = require("../controllers/unitController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createUnit);
router.get("/all", authMiddleware, getUnits);

module.exports = router;
