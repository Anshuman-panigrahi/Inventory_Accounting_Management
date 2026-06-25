const prisma = require("../config/prisma");

exports.getGSTSummary = async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Get sales GST
    const sales = await prisma.sale.findMany({
      where: { companyId, ...dateFilter },
    });

    const salesCGST = sales.reduce((sum, s) => sum + s.cgst, 0);
    const salesSGST = sales.reduce((sum, s) => sum + s.sgst, 0);
    const salesIGST = sales.reduce((sum, s) => sum + s.igst, 0);
    const salesTotalGST = sales.reduce((sum, s) => sum + s.totalGst, 0);

    // Get purchases GST (input credit)
    const purchases = await prisma.purchase.findMany({
      where: { companyId, ...dateFilter },
    });

    const purchaseCGST = purchases.reduce((sum, p) => sum + p.cgst, 0);
    const purchaseSGST = purchases.reduce((sum, p) => sum + p.sgst, 0);
    const purchaseIGST = purchases.reduce((sum, p) => sum + p.igst, 0);
    const purchaseTotalGST = purchases.reduce((sum, p) => sum + p.totalGst, 0);

    // Net GST payable
    const netCGST = salesCGST - purchaseCGST;
    const netSGST = salesSGST - purchaseSGST;
    const netIGST = salesIGST - purchaseIGST;
    const netGST = salesTotalGST - purchaseTotalGST;

    res.status(200).json({
      output: {
        cgst: salesCGST,
        sgst: salesSGST,
        igst: salesIGST,
        total: salesTotalGST,
        salesCount: sales.length,
      },
      input: {
        cgst: purchaseCGST,
        sgst: purchaseSGST,
        igst: purchaseIGST,
        total: purchaseTotalGST,
        purchaseCount: purchases.length,
      },
      net: {
        cgst: netCGST,
        sgst: netSGST,
        igst: netIGST,
        total: netGST,
        payable: netGST > 0 ? netGST : 0,
        refundable: netGST < 0 ? Math.abs(netGST) : 0,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getGSTReport = async (req, res) => {
  try {
    const { companyId, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const sales = await prisma.sale.findMany({
      where: { companyId, ...dateFilter },
      include: {
        customer: { select: { name: true } },
        items: { include: { stockItem: { select: { name: true } } } },
      },
      orderBy: { date: "desc" },
    });

    const purchases = await prisma.purchase.findMany({
      where: { companyId, ...dateFilter },
      include: {
        supplier: { select: { name: true } },
        items: { include: { stockItem: { select: { name: true } } } },
      },
      orderBy: { date: "desc" },
    });

    res.status(200).json({
      salesReport: sales.map((s) => ({
        invoiceNo: s.invoiceNo,
        date: s.date,
        customer: s.customer.name,
        subtotal: s.subtotal,
        cgst: s.cgst,
        sgst: s.sgst,
        igst: s.igst,
        totalGst: s.totalGst,
        grandTotal: s.grandTotal,
      })),
      purchaseReport: purchases.map((p) => ({
        billNo: p.billNo,
        date: p.date,
        supplier: p.supplier.name,
        subtotal: p.subtotal,
        cgst: p.cgst,
        sgst: p.sgst,
        igst: p.igst,
        totalGst: p.totalGst,
        grandTotal: p.grandTotal,
      })),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
