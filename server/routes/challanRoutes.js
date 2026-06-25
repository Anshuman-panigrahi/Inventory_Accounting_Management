const express = require("express");
const router = express.Router();
const challanController = require("../controllers/challanController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, challanController.createChallan);
router.get("/", authMiddleware, challanController.getChallans);
router.get("/:id", authMiddleware, challanController.getChallanById);
router.put("/:id/status", authMiddleware, challanController.updateStatus);

module.exports = router;
