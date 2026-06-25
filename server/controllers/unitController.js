const prisma = require("../config/prisma");

exports.createUnit = async (req, res) => {
  try {
    const { name, companyId } = req.body;

    if (!name || !companyId) {
      return res.status(400).json({
        message: "Unit name and companyId are required",
      });
    }

    const unit = await prisma.unit.create({
      data: {
        name,
        companyId,
      },
    });

    res.status(201).json({
      message: "Unit created successfully",
      unit,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getUnits = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) {
      where.companyId = companyId;
    }

    const units = await prisma.unit.findMany({
      where,
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json(units);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deleteUnit = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.unit.delete({ where: { id } });
    res.status(200).json({ message: "Unit deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
