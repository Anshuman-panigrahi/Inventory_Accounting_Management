const prisma = require("../config/prisma");

exports.createStockItem = async (req, res) => {
  try {
    const { name, sku, purchasePrice, sellingPrice, quantity, stockGroupId, unitId, companyId } = req.body;

    const stockItem = await prisma.stockItem.create({
      data: {
        name,
        sku,
        purchasePrice: parseFloat(purchasePrice),
        sellingPrice: parseFloat(sellingPrice),
        quantity: parseInt(quantity) || 0,
        stockGroupId,
        unitId,
        companyId,
      },
    });

    res.status(201).json({
      message: "Stock Item created successfully",
      stockItem,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getStockItems = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) {
      where.companyId = companyId;
    }

    const stockItems = await prisma.stockItem.findMany({
      where,
      include: {
        stockGroup: true,
        unit: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json(stockItems);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deleteStockItem = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.stockItem.delete({
      where: { id },
    });

    res.status(200).json({
      message: "Stock Item deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};
