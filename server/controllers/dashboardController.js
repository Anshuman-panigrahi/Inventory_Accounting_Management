const prisma = require("../config/prisma");

// Dashboard Summary
exports.getSummary = async (req, res) => {
  try {
    const { companyId } = req.query;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalSalesData,
      totalPurchasesData,
      totalCustomers,
      totalSuppliers,
      totalProducts,
      todaySalesData,
      todayPurchasesData,
      outstandingData
    ] = await Promise.all([
      prisma.sale.aggregate({
        where: { companyId },
        _sum: { grandTotal: true },
        _count: true,
      }),
      prisma.purchase.aggregate({
        where: { companyId },
        _sum: { grandTotal: true },
        _count: true,
      }),
      prisma.customer.count({ where: { companyId } }),
      prisma.supplier.count({ where: { companyId } }),
      prisma.stockItem.count({ where: { companyId } }),
      prisma.sale.aggregate({
        where: {
          companyId,
          date: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
        _sum: { grandTotal: true },
      }),
      prisma.purchase.aggregate({
        where: {
          companyId,
          date: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
        _sum: { grandTotal: true },
      }),
      prisma.customer.aggregate({
        where: { companyId },
        _sum: { outstandingBalance: true },
      }),
    ]);

    // Manually count low stock items
    const allItems = await prisma.stockItem.findMany({
      where: { companyId },
      select: { quantity: true, lowStockThreshold: true },
    });
    const lowStockCount = allItems.filter(
      (item) => item.quantity <= item.lowStockThreshold
    ).length;

    res.status(200).json({
      todaySales: todaySalesData._sum.grandTotal || 0,
      todayPurchases: todayPurchasesData._sum.grandTotal || 0,
      totalCustomers,
      totalSuppliers,
      totalProducts,
      lowStockItems: lowStockCount,
      outstandingAmount: outstandingData._sum.outstandingBalance || 0,
      revenue: totalSalesData._sum.grandTotal || 0,
      totalSales: totalSalesData._sum.grandTotal || 0,
      totalSalesCount: totalSalesData._count,
      totalPurchases: totalPurchasesData._sum.grandTotal || 0,
      totalPurchasesCount: totalPurchasesData._count,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Monthly Sales Chart Data (last 12 months)
exports.getSalesChart = async (req, res) => {
  try {
    const { companyId } = req.query;

    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const sales = await prisma.sale.findMany({
      where: {
        companyId,
        date: { gte: twelveMonthsAgo },
      },
      select: { date: true, grandTotal: true },
      orderBy: { date: "asc" },
    });

    const purchases = await prisma.purchase.findMany({
      where: {
        companyId,
        date: { gte: twelveMonthsAgo },
      },
      select: { date: true, grandTotal: true },
      orderBy: { date: "asc" },
    });

    // Group by month
    const monthlyData = {};
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
      monthlyData[key] = { month: key, sales: 0, purchases: 0 };
    }

    sales.forEach((s) => {
      const d = new Date(s.date);
      const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
      if (monthlyData[key]) {
        monthlyData[key].sales += s.grandTotal;
      }
    });

    purchases.forEach((p) => {
      const d = new Date(p.date);
      const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
      if (monthlyData[key]) {
        monthlyData[key].purchases += p.grandTotal;
      }
    });

    res.status(200).json(Object.values(monthlyData));
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Top selling products
exports.getTopProducts = async (req, res) => {
  try {
    const { companyId } = req.query;

    const saleItems = await prisma.saleItem.findMany({
      where: {
        sale: { companyId },
      },
      include: {
        stockItem: { select: { name: true } },
      },
    });

    // Aggregate by stock item
    const productMap = {};
    saleItems.forEach((item) => {
      const name = item.stockItem.name;
      if (!productMap[name]) {
        productMap[name] = { name, totalQuantity: 0, totalAmount: 0 };
      }
      productMap[name].totalQuantity += item.quantity;
      productMap[name].totalAmount += item.amount;
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    res.status(200).json(topProducts);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Customer specific metrics dashboard
exports.getCustomerDashboard = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // 1. Total purchases (sales to this customer)
    const salesAggregate = await prisma.sale.aggregate({
      where: { customerId: id },
      _sum: { grandTotal: true },
    });

    // 2. Recent orders
    const recentOrders = await prisma.order.findMany({
      where: { customerId: id },
      orderBy: { orderDate: "desc" },
      take: 10,
    });

    // 3. Payment history (list of sales and invoices)
    const salesHistory = await prisma.sale.findMany({
      where: { customerId: id },
      orderBy: { date: "desc" },
      take: 10,
    });

    res.status(200).json({
      customer,
      totalPurchases: salesAggregate._sum.grandTotal || 0,
      outstandingBalance: customer.outstandingBalance,
      recentOrders,
      paymentHistory: salesHistory,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Supplier specific metrics dashboard
exports.getSupplierDashboard = async (req, res) => {
  try {
    const { id } = req.params;

    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    // 1. Total purchases from this supplier
    const purchasesAggregate = await prisma.purchase.aggregate({
      where: { supplierId: id },
      _sum: { grandTotal: true },
    });

    // 2. Recent orders (Purchase Orders)
    const recentOrders = await prisma.purchaseOrder.findMany({
      where: { supplierId: id },
      orderBy: { orderDate: "desc" },
      take: 10,
    });

    res.status(200).json({
      supplier,
      totalPurchases: purchasesAggregate._sum.grandTotal || 0,
      pendingPayments: supplier.outstandingDues,
      recentOrders,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Activity Dashboard (Latest ERP activity)
exports.getActivityDashboard = async (req, res) => {
  try {
    const { companyId } = req.query;

    const [
      latestSales,
      latestPurchases,
      latestCustomers,
      latestSuppliers,
      recentStockChanges,
    ] = await Promise.all([
      prisma.sale.findMany({
        where: { companyId },
        orderBy: { date: "desc" },
        take: 5,
        include: { customer: true },
      }),
      prisma.purchase.findMany({
        where: { companyId },
        orderBy: { date: "desc" },
        take: 5,
        include: { supplier: true },
      }),
      prisma.customer.findMany({
        where: { companyId },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.supplier.findMany({
        where: { companyId },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.stockMovement.findMany({
        where: { companyId },
        orderBy: { date: "desc" },
        take: 5,
        include: { stockItem: true },
      }),
    ]);

    res.status(200).json({
      latestSales,
      latestPurchases,
      latestCustomers,
      latestSuppliers,
      recentStockChanges,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
