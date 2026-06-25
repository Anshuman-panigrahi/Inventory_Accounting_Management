const express = require("express");
const router = express.Router();

const {
  createBackup,
  listBackups,
  exportBackup,
  importData,
  deleteBackup
} = require("../controllers/backupController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, createBackup);
router.get("/list", authMiddleware, listBackups);
router.get("/export/:id", authMiddleware, exportBackup);
router.post("/import", authMiddleware, importData);
router.delete("/:id", authMiddleware, deleteBackup);

module.exports = router;
