const prisma = require("../config/prisma");

exports.createBankAccount = async (req, res) => {
  try {
    const { bankName, accountNumber, ifscCode, branch, balance, companyId } = req.body;

    const bankAccount = await prisma.bankAccount.create({
      data: {
        bankName,
        accountNumber,
        ifscCode,
        branch,
        balance: parseFloat(balance) || 0,
        companyId,
      },
    });

    res.status(201).json({
      message: "Bank account created successfully",
      bankAccount,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getBankAccounts = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;

    const bankAccounts = await prisma.bankAccount.findMany({
      where,
      include: {
        transactions: {
          orderBy: { date: "desc" },
          take: 5,
        },
      },
      orderBy: { bankName: "asc" },
    });

    res.status(200).json(bankAccounts);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const { bankAccountId, type, amount, date, description, reference } = req.body;

    const transaction = await prisma.bankTransaction.create({
      data: {
        type, // deposit or withdrawal
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        description,
        reference,
        bankAccountId,
      },
    });

    // Update bank account balance
    const balanceChange = type === "deposit" ? parseFloat(amount) : -parseFloat(amount);
    await prisma.bankAccount.update({
      where: { id: bankAccountId },
      data: {
        balance: { increment: balanceChange },
      },
    });

    res.status(201).json({
      message: "Transaction created successfully",
      transaction,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { bankAccountId, startDate, endDate } = req.query;

    const where = {};
    if (bankAccountId) where.bankAccountId = bankAccountId;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const transactions = await prisma.bankTransaction.findMany({
      where,
      include: { bankAccount: true },
      orderBy: { date: "desc" },
    });

    res.status(200).json(transactions);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBankAccount = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.bankAccount.delete({ where: { id } });

    res.status(200).json({
      message: "Bank account deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
