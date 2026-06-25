const express = require("express");
const router = express.Router();
const warehouseController = require("../controllers/warehouseController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, warehouseController.createWarehouse);
router.get("/", authMiddleware, warehouseController.getWarehouses);
router.delete("/:id", authMiddleware, warehouseController.deleteWarehouse);
router.post("/transfer", authMiddleware, warehouseController.transferStock);
router.get("/stock-report", authMiddleware, warehouseController.getWarehouseStockReport);

module.exports = router;
