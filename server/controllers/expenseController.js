const prisma = require("../config/prisma");

exports.createExpense = async (req, res) => {
  try {
    const { category, amount, date, description, paymentMode, companyId } = req.body;

    const expense = await prisma.expense.create({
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
      message: "Expense created successfully",
      expense,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getExpenses = async (req, res) => {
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

    const expenses = await prisma.expense.findMany({
      where,
      orderBy: { date: "desc" },
    });

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.status(200).json({ expenses, total });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.expense.delete({ where: { id } });

    res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
