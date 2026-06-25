const prisma = require("../config/prisma");

// Create Warehouse
exports.createWarehouse = async (req, res) => {
  try {
    const { name, address, companyId } = req.body;

    const warehouse = await prisma.warehouse.create({
      data: {
        name,
        address,
        companyId,
      },
    });

    res.status(201).json({ message: "Warehouse created successfully", warehouse });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Warehouses
exports.getWarehouses = async (req, res) => {
  try {
    const { companyId } = req.query;

    const warehouses = await prisma.warehouse.findMany({
      where: { companyId },
      include: {
        stocks: {
          include: { stockItem: true },
        },
      },
    });

    res.status(200).json(warehouses);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete Warehouse
exports.deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.warehouse.delete({ where: { id } });
    res.status(200).json({ message: "Warehouse deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Stock Transfer
exports.transferStock = async (req, res) => {
  try {
    const { transferNo, sourceWarehouseId, targetWarehouseId, stockItemId, quantity, companyId } = req.body;
    const qty = parseInt(quantity);

    if (qty <= 0) {
      return res.status(400).json({ message: "Quantity must be greater than zero" });
    }

    if (sourceWarehouseId === targetWarehouseId) {
      return res.status(400).json({ message: "Source and Target warehouses cannot be the same" });
    }

    // 1. Verify source warehouse stock
    const sourceStock = await prisma.warehouseStock.findUnique({
      where: {
        warehouseId_stockItemId: {
          warehouseId: sourceWarehouseId,
          stockItemId,
        },
      },
    });

    if (!sourceStock || sourceStock.quantity < qty) {
      return res.status(400).json({
        message: `Insufficient stock in source warehouse. Available: ${sourceStock ? sourceStock.quantity : 0}`,
      });
    }

    const transfer = await prisma.$transaction(async (tx) => {
      // 2. Decrement source warehouse stock
      await tx.warehouseStock.update({
        where: {
          warehouseId_stockItemId: {
            warehouseId: sourceWarehouseId,
            stockItemId,
          },
        },
        data: {
          quantity: { decrement: qty },
        },
      });

      // 3. Increment target warehouse stock (upsert)
      await tx.warehouseStock.upsert({
        where: {
          warehouseId_stockItemId: {
            warehouseId: targetWarehouseId,
            stockItemId,
          },
        },
        update: {
          quantity: { increment: qty },
        },
        create: {
          warehouseId: targetWarehouseId,
          stockItemId,
          quantity: qty,
        },
      });

      // 4. Create StockTransfer log
      const newTransfer = await tx.stockTransfer.create({
        data: {
          transferNo,
          sourceWarehouseId,
          targetWarehouseId,
          stockItemId,
          quantity: qty,
          companyId,
        },
      });

      // 5. Log StockMovement
      await tx.stockMovement.create({
        data: {
          type: "transfer",
          quantity: qty,
          reference: `Transfer: ${transferNo}`,
          notes: `Transferred ${qty} from warehouse ${sourceWarehouseId} to ${targetWarehouseId}`,
          stockItemId,
          companyId,
        },
      });

      return newTransfer;
    });

    res.status(201).json({ message: "Stock transferred successfully", transfer });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Warehouse Stock Report
exports.getWarehouseStockReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    const warehouses = await prisma.warehouse.findMany({
      where: { companyId },
      include: {
        stocks: {
          include: {
            stockItem: {
              include: { unit: true },
            },
          },
        },
      },
    });

    // Format output
    const report = warehouses.map((w) => ({
      warehouseId: w.id,
      warehouseName: w.name,
      address: w.address,
      items: w.stocks.map((s) => ({
        stockItemId: s.stockItemId,
        name: s.stockItem.name,
        sku: s.stockItem.sku,
        quantity: s.quantity,
        unit: s.stockItem.unit.name,
      })),
    }));

    res.status(200).json(report);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
