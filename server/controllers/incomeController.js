const prisma = require("../config/prisma");

exports.createIncome = async (req, res) => {
  try {
    const { category, amount, date, description, paymentMode, companyId } = req.body;

    const income = await prisma.income.create({
      data: {
        category,
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        description,
        paymentMode: paymentMode || "cash",
        companyId,
      },
    });

    res.status(201).json({
      message: "Income created successfully",
      income,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getIncomes = async (req, res) => {
  try {
    const { companyId, startDate, endDate, category } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (category) where.category = category;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const incomes = await prisma.income.findMany({
      where,
      orderBy: { date: "desc" },
    });

    const total = incomes.reduce((sum, i) => sum + i.amount, 0);

    res.status(200).json({ incomes, total });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.income.delete({ where: { id } });

    res.status(200).json({
      message: "Income deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
