const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/uploadController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, uploadController.upload.single("file"), uploadController.uploadFile);

module.exports = router;
