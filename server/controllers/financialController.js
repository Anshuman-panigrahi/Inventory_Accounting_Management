const prisma = require("../config/prisma");

// Trial Balance
exports.getTrialBalance = async (req, res) => {
  try {
    const { companyId } = req.query;

    const [sales, purchases, expenses, incomes] = await Promise.all([
      prisma.sale.aggregate({
        where: { companyId },
        _sum: { grandTotal: true },
      }),
      prisma.purchase.aggregate({
        where: { companyId },
        _sum: { grandTotal: true },
      }),
      prisma.expense.aggregate({
        where: { companyId },
        _sum: { amount: true },
      }),
      prisma.income.aggregate({
        where: { companyId },
        _sum: { amount: true },
      }),
    ]);

    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
      select: { quantity: true, purchasePrice: true },
    });
    const stockValue = stockItems.reduce(
      (sum, item) => sum + item.quantity * item.purchasePrice,
      0
    );

    const bankAccounts = await prisma.bankAccount.findMany({
      where: { companyId },
      select: { balance: true },
    });
    const bankBalance = bankAccounts.reduce(
      (sum, acc) => sum + acc.balance,
      0
    );

    const cashBalance = await prisma.cashEntry.findMany({
      where: { companyId },
    });
    const cashIn = cashBalance
      .filter((e) => e.type === "cash_in")
      .reduce((sum, e) => sum + e.amount, 0);
    const cashOut = cashBalance
      .filter((e) => e.type === "cash_out")
      .reduce((sum, e) => sum + e.amount, 0);

    const trialBalance = {
      debit: {
        purchases: purchases._sum.grandTotal || 0,
        expenses: expenses._sum.amount || 0,
        stock: stockValue,
        bankBalance,
        cashBalance: cashIn - cashOut,
      },
      credit: {
        sales: sales._sum.grandTotal || 0,
        incomes: incomes._sum.amount || 0,
      },
    };

    trialBalance.debit.total = Object.values(trialBalance.debit).reduce(
      (sum, v) => sum + v,
      0
    );
    trialBalance.credit.total = Object.values(trialBalance.credit).reduce(
      (sum, v) => sum + v,
      0
    );

    res.status(200).json(trialBalance);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Profit & Loss
exports.getProfitLoss = async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const [salesData, purchaseData, expenseData, incomeData] = await Promise.all([
      prisma.sale.aggregate({
        where: { companyId, ...dateFilter },
        _sum: { grandTotal: true, subtotal: true, totalGst: true },
      }),
      prisma.purchase.aggregate({
        where: { companyId, ...dateFilter },
        _sum: { grandTotal: true, subtotal: true, totalGst: true },
      }),
      prisma.expense.aggregate({
        where: { companyId, ...dateFilter },
        _sum: { amount: true },
      }),
      prisma.income.aggregate({
        where: { companyId, ...dateFilter },
        _sum: { amount: true },
      }),
    ]);

    const revenue = (salesData._sum.grandTotal || 0) + (incomeData._sum.amount || 0);
    const costOfGoods = purchaseData._sum.grandTotal || 0;
    const operatingExpenses = expenseData._sum.amount || 0;
    const grossProfit = (salesData._sum.subtotal || 0) - (purchaseData._sum.subtotal || 0);
    const netProfit = revenue - costOfGoods - operatingExpenses;

    res.status(200).json({
      revenue: {
        sales: salesData._sum.grandTotal || 0,
        otherIncome: incomeData._sum.amount || 0,
        total: revenue,
      },
      expenses: {
        costOfGoods,
        operatingExpenses,
        total: costOfGoods + operatingExpenses,
      },
      grossProfit,
      netProfit,
      gst: {
        outputGst: salesData._sum.totalGst || 0,
        inputGst: purchaseData._sum.totalGst || 0,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Balance Sheet
exports.getBalanceSheet = async (req, res) => {
  try {
    const { companyId } = req.query;

    // Assets
    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
      select: { quantity: true, purchasePrice: true },
    });
    const inventoryValue = stockItems.reduce(
      (sum, item) => sum + item.quantity * item.purchasePrice,
      0
    );

    const bankAccounts = await prisma.bankAccount.findMany({
      where: { companyId },
    });
    const bankBalance = bankAccounts.reduce((sum, acc) => sum + acc.balance, 0);

    const cashEntries = await prisma.cashEntry.findMany({
      where: { companyId },
    });
    const cashIn = cashEntries
      .filter((e) => e.type === "cash_in")
      .reduce((sum, e) => sum + e.amount, 0);
    const cashOut = cashEntries
      .filter((e) => e.type === "cash_out")
      .reduce((sum, e) => sum + e.amount, 0);
    const cashBalance = cashIn - cashOut;

    // Receivables (unpaid sales)
    const receivables = await prisma.sale.aggregate({
      where: { companyId, status: { not: "paid" } },
      _sum: { grandTotal: true },
    });

    // Liabilities (unpaid purchases)
    const payables = await prisma.purchase.aggregate({
      where: { companyId, status: { not: "paid" } },
      _sum: { grandTotal: true },
    });

    const totalAssets =
      inventoryValue +
      bankBalance +
      cashBalance +
      (receivables._sum.grandTotal || 0);
    const totalLiabilities = payables._sum.grandTotal || 0;
    const equity = totalAssets - totalLiabilities;

    res.status(200).json({
      assets: {
        inventory: inventoryValue,
        bankBalance,
        cashBalance,
        receivables: receivables._sum.grandTotal || 0,
        total: totalAssets,
      },
      liabilities: {
        payables: payables._sum.grandTotal || 0,
        total: totalLiabilities,
      },
      equity,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Cash Flow
exports.getCashFlow = async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const cashEntries = await prisma.cashEntry.findMany({
      where: { companyId, ...dateFilter },
      orderBy: { date: "desc" },
    });

    const bankTransactions = await prisma.bankTransaction.findMany({
      where: {
        bankAccount: { companyId },
        ...dateFilter,
      },
      include: { bankAccount: { select: { bankName: true } } },
      orderBy: { date: "desc" },
    });

    const cashInflow = cashEntries
      .filter((e) => e.type === "cash_in")
      .reduce((sum, e) => sum + e.amount, 0);
    const cashOutflow = cashEntries
      .filter((e) => e.type === "cash_out")
      .reduce((sum, e) => sum + e.amount, 0);
    const bankDeposits = bankTransactions
      .filter((t) => t.type === "deposit")
      .reduce((sum, t) => sum + t.amount, 0);
    const bankWithdrawals = bankTransactions
      .filter((t) => t.type === "withdrawal")
      .reduce((sum, t) => sum + t.amount, 0);

    res.status(200).json({
      cash: {
        inflow: cashInflow,
        outflow: cashOutflow,
        net: cashInflow - cashOutflow,
        entries: cashEntries,
      },
      bank: {
        deposits: bankDeposits,
        withdrawals: bankWithdrawals,
        net: bankDeposits - bankWithdrawals,
        transactions: bankTransactions,
      },
      totalInflow: cashInflow + bankDeposits,
      totalOutflow: cashOutflow + bankWithdrawals,
      netCashFlow: cashInflow + bankDeposits - cashOutflow - bankWithdrawals,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Ledger Statement
exports.getLedgerStatement = async (req, res) => {
  try {
    const { companyId } = req.query;

    const ledgers = await prisma.ledger.findMany({
      where: { companyId },
      orderBy: { createdAt: "asc" },
    });

    res.status(200).json(ledgers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
