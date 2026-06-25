const prisma = require("../config/prisma");

exports.createStockGroup = async (req, res) => {
  try {
    const { name, companyId } = req.body;

    const stockGroup = await prisma.stockGroup.create({
      data: {
        name,
        companyId,
      },
    });

    res.status(201).json({
      message: "Stock Group created successfully",
      stockGroup,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getStockGroups = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) {
      where.companyId = companyId;
    }

    const stockGroups = await prisma.stockGroup.findMany({
      where,
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json(stockGroups);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deleteStockGroup = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.stockGroup.delete({ where: { id } });
    res.status(200).json({ message: "Stock Group deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
