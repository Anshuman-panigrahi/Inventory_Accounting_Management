const prisma = require("../config/prisma");

// Stock In
exports.stockIn = async (req, res) => {
  try {
    const { stockItemId, quantity, companyId, reference, notes } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const stockItem = await tx.stockItem.update({
        where: { id: stockItemId },
        data: {
          quantity: { increment: parseInt(quantity) },
          lastMovementDate: new Date(),
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          type: "stock_in",
          quantity: parseInt(quantity),
          reference,
          notes,
          stockItemId,
          companyId,
        },
      });

      return { stockItem, movement };
    });

    res.status(201).json({
      message: "Stock in recorded successfully",
      ...result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Stock Out
exports.stockOut = async (req, res) => {
  try {
    const { stockItemId, quantity, companyId, reference, notes } = req.body;

    const stockItem = await prisma.stockItem.findUnique({
      where: { id: stockItemId },
    });

    if (!stockItem || stockItem.quantity < parseInt(quantity)) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedItem = await tx.stockItem.update({
        where: { id: stockItemId },
        data: {
          quantity: { decrement: parseInt(quantity) },
          lastMovementDate: new Date(),
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          type: "stock_out",
          quantity: parseInt(quantity),
          reference,
          notes,
          stockItemId,
          companyId,
        },
      });

      return { stockItem: updatedItem, movement };
    });

    res.status(201).json({
      message: "Stock out recorded successfully",
      ...result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Stock Adjustment
exports.stockAdjustment = async (req, res) => {
  try {
    const { stockItemId, quantity, companyId, notes } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const stockItem = await tx.stockItem.update({
        where: { id: stockItemId },
        data: {
          quantity: parseInt(quantity),
          lastMovementDate: new Date(),
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          type: "adjustment",
          quantity: parseInt(quantity),
          notes: notes || "Manual adjustment",
          stockItemId,
          companyId,
        },
      });

      return { stockItem, movement };
    });

    res.status(200).json({
      message: "Stock adjusted successfully",
      ...result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Stock Transfer (between items or locations - simplified)
exports.stockTransfer = async (req, res) => {
  try {
    const { fromStockItemId, toStockItemId, quantity, companyId, notes } = req.body;

    const fromItem = await prisma.stockItem.findUnique({
      where: { id: fromStockItemId },
    });

    if (!fromItem || fromItem.quantity < parseInt(quantity)) {
      return res.status(400).json({ message: "Insufficient stock in source item" });
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.stockItem.update({
        where: { id: fromStockItemId },
        data: {
          quantity: { decrement: parseInt(quantity) },
          lastMovementDate: new Date(),
        },
      });

      await tx.stockItem.update({
        where: { id: toStockItemId },
        data: {
          quantity: { increment: parseInt(quantity) },
          lastMovementDate: new Date(),
        },
      });

      const movementOut = await tx.stockMovement.create({
        data: {
          type: "transfer",
          quantity: parseInt(quantity),
          notes: `Transfer out: ${notes || ""}`,
          stockItemId: fromStockItemId,
          companyId,
        },
      });

      const movementIn = await tx.stockMovement.create({
        data: {
          type: "transfer",
          quantity: parseInt(quantity),
          notes: `Transfer in: ${notes || ""}`,
          stockItemId: toStockItemId,
          companyId,
        },
      });

      return { movementOut, movementIn };
    });

    res.status(200).json({
      message: "Stock transferred successfully",
      ...result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Current Stock
exports.getCurrentStock = async (req, res) => {
  try {
    const { companyId } = req.query;

    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
      include: {
        stockGroup: { select: { name: true } },
        unit: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    });

    res.status(200).json(stockItems);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Stock Movement History
exports.getHistory = async (req, res) => {
  try {
    const { companyId, stockItemId, type, startDate, endDate } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (stockItemId) where.stockItemId = stockItemId;
    if (type) where.type = type;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const movements = await prisma.stockMovement.findMany({
      where,
      include: {
        stockItem: {
          select: { name: true, sku: true, unit: { select: { name: true } } },
        },
      },
      orderBy: { date: "desc" },
    });

    res.status(200).json(movements);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Low Stock Alert
exports.getLowStock = async (req, res) => {
  try {
    const { companyId } = req.query;

    const allItems = await prisma.stockItem.findMany({
      where: { companyId },
      include: {
        stockGroup: { select: { name: true } },
        unit: { select: { name: true } },
      },
    });

    const lowStockItems = allItems.filter(
      (item) => item.quantity <= item.lowStockThreshold
    );

    res.status(200).json(lowStockItems);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
