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
      message: "Server Error",
    });
  }
};
