const prisma = require("../config/prisma");

// Create Stock Adjustment
exports.adjustStock = async (req, res) => {
  try {
    const { adjustmentNo, warehouseId, stockItemId, quantity, reason, companyId } = req.body;
    const qty = parseInt(quantity); // Can be positive or negative

    if (qty === 0) {
      return res.status(400).json({ message: "Adjustment quantity cannot be zero" });
    }

    // If negative adjustment (deduction), verify warehouse has enough stock
    if (qty < 0) {
      const warehouseStock = await prisma.warehouseStock.findUnique({
        where: {
          warehouseId_stockItemId: {
            warehouseId,
            stockItemId,
          },
        },
      });

      if (!warehouseStock || warehouseStock.quantity < Math.abs(qty)) {
        return res.status(400).json({
          message: `Insufficient stock in warehouse to deduct. Available: ${warehouseStock ? warehouseStock.quantity : 0}`,
        });
      }
    }

    const adjustment = await prisma.$transaction(async (tx) => {
      // 1. Create StockAdjustment log
      const newAdjustment = await tx.stockAdjustment.create({
        data: {
          adjustmentNo,
          warehouseId,
          stockItemId,
          quantity: qty,
          reason,
          companyId,
        },
      });

      // 2. Adjust warehouse stock (upsert)
      await tx.warehouseStock.upsert({
        where: {
          warehouseId_stockItemId: {
            warehouseId,
            stockItemId,
          },
        },
        update: {
          quantity: { increment: qty },
        },
        create: {
          warehouseId,
          stockItemId,
          quantity: qty,
        },
      });

      // 3. Adjust global StockItem stock
      await tx.stockItem.update({
        where: { id: stockItemId },
        data: {
          quantity: { increment: qty },
          lastMovementDate: new Date(),
        },
      });

      // 4. Log StockMovement
      await tx.stockMovement.create({
        data: {
          type: "adjustment",
          quantity: Math.abs(qty),
          reference: `Adjustment: ${adjustmentNo}`,
          notes: `Stock adjustment: ${reason} (Qty: ${qty})`,
          stockItemId,
          companyId,
        },
      });

      return newAdjustment;
    });

    res.status(201).json({ message: "Stock adjusted successfully", adjustment });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Adjustments
exports.getAdjustments = async (req, res) => {
  try {
    const { companyId } = req.query;

    const adjustments = await prisma.stockAdjustment.findMany({
      where: { companyId },
      include: {
        stockItem: true,
      },
      orderBy: { date: "desc" },
    });

    res.status(200).json(adjustments);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
