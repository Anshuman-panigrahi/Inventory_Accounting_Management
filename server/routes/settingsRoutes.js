const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingsController");

router.get("/:companyId", authMiddleware, getSettings);
router.put("/:companyId", authMiddleware, roleMiddleware("admin"), updateSettings);

module.exports = router;
