const prisma = require("../config/prisma");

// Sales Report
exports.getSalesReport = async (req, res) => {
  try {
    const { companyId, startDate, endDate, customerId } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (customerId) where.customerId = customerId;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        customer: { select: { name: true, mobile: true } },
        items: {
          include: { stockItem: { select: { name: true } } },
        },
      },
      orderBy: { date: "desc" },
    });

    const summary = {
      totalSales: sales.length,
      totalAmount: sales.reduce((sum, s) => sum + s.grandTotal, 0),
      totalGst: sales.reduce((sum, s) => sum + s.totalGst, 0),
      paidCount: sales.filter((s) => s.status === "paid").length,
      unpaidCount: sales.filter((s) => s.status === "unpaid").length,
    };

    res.status(200).json({ sales, summary });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Purchase Report
exports.getPurchaseReport = async (req, res) => {
  try {
    const { companyId, startDate, endDate, supplierId } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (supplierId) where.supplierId = supplierId;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const purchases = await prisma.purchase.findMany({
      where,
      include: {
        supplier: { select: { name: true, mobile: true } },
        items: {
          include: { stockItem: { select: { name: true } } },
        },
      },
      orderBy: { date: "desc" },
    });

    const summary = {
      totalPurchases: purchases.length,
      totalAmount: purchases.reduce((sum, p) => sum + p.grandTotal, 0),
      totalGst: purchases.reduce((sum, p) => sum + p.totalGst, 0),
      paidCount: purchases.filter((p) => p.status === "paid").length,
      unpaidCount: purchases.filter((p) => p.status === "unpaid").length,
    };

    res.status(200).json({ purchases, summary });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Inventory Report
exports.getInventoryReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
      include: {
        stockGroup: { select: { name: true } },
        unit: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    });

    const summary = {
      totalItems: stockItems.length,
      totalValue: stockItems.reduce(
        (sum, item) => sum + item.quantity * item.purchasePrice,
        0
      ),
      lowStockItems: stockItems.filter(
        (item) => item.quantity <= item.lowStockThreshold
      ),
      outOfStock: stockItems.filter((item) => item.quantity === 0),
    };

    res.status(200).json({ stockItems, summary });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Customer Report
exports.getCustomerReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    const customers = await prisma.customer.findMany({
      where: { companyId },
      include: {
        sales: {
          select: { grandTotal: true, status: true, date: true },
        },
        _count: { select: { sales: true, invoices: true } },
      },
      orderBy: { name: "asc" },
    });

    const report = customers.map((c) => ({
      id: c.id,
      name: c.name,
      mobile: c.mobile,
      totalSales: c.sales.reduce((sum, s) => sum + s.grandTotal, 0),
      salesCount: c._count.sales,
      invoiceCount: c._count.invoices,
      outstandingBalance: c.outstandingBalance,
    }));

    res.status(200).json(report);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Supplier Report
exports.getSupplierReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    const suppliers = await prisma.supplier.findMany({
      where: { companyId },
      include: {
        purchases: {
          select: { grandTotal: true, status: true, date: true },
        },
        _count: { select: { purchases: true } },
      },
      orderBy: { name: "asc" },
    });

    const report = suppliers.map((s) => ({
      id: s.id,
      name: s.name,
      mobile: s.mobile,
      totalPurchases: s.purchases.reduce((sum, p) => sum + p.grandTotal, 0),
      purchaseCount: s._count.purchases,
      outstandingDues: s.outstandingDues,
    }));

    res.status(200).json(report);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Ledger Report
exports.getLedgerReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    const ledgers = await prisma.ledger.findMany({
      where: { companyId },
      orderBy: { type: "asc" },
    });

    const grouped = {
      income: ledgers.filter((l) => l.type === "income"),
      expense: ledgers.filter((l) => l.type === "expense"),
      asset: ledgers.filter((l) => l.type === "asset"),
      liability: ledgers.filter((l) => l.type === "liability"),
    };

    res.status(200).json({ ledgers, grouped });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
