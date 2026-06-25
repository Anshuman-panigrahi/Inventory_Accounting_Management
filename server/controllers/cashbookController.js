const prisma = require("../config/prisma");

exports.createEntry = async (req, res) => {
  try {
    const { type, amount, date, description, reference, companyId } = req.body;

    const entry = await prisma.cashEntry.create({
      data: {
        type, // cash_in or cash_out
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        description,
        reference,
        companyId,
      },
    });

    res.status(201).json({
      message: "Cash entry created successfully",
      entry,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getEntries = async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const entries = await prisma.cashEntry.findMany({
      where,
      orderBy: { date: "desc" },
    });

    res.status(200).json(entries);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getBalance = async (req, res) => {
  try {
    const { companyId, date } = req.query;

    const targetDate = date ? new Date(date) : new Date();

    // Get all entries up to the target date
    const entries = await prisma.cashEntry.findMany({
      where: {
        companyId,
        date: { lte: targetDate },
      },
      orderBy: { date: "asc" },
    });

    let openingBalance = 0;
    let totalCashIn = 0;
    let totalCashOut = 0;

    entries.forEach((entry) => {
      if (entry.type === "cash_in") {
        totalCashIn += entry.amount;
      } else {
        totalCashOut += entry.amount;
      }
    });

    const closingBalance = openingBalance + totalCashIn - totalCashOut;

    res.status(200).json({
      openingBalance,
      totalCashIn,
      totalCashOut,
      closingBalance,
      entriesCount: entries.length,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteEntry = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.cashEntry.delete({ where: { id } });

    res.status(200).json({
      message: "Cash entry deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
