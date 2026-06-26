const prisma = require("../config/prisma");

// Global Search across all modules
exports.globalSearch = async (req, res) => {
  try {
    const { q, companyId } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ message: "Search query must be at least 2 characters" });
    }

    const term = q.trim();

    const [customers, suppliers, invoices, sales, purchases, stockItems, ledgers, orders, quotations] = await Promise.all([
      prisma.customer.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { mobile: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, name: true, mobile: true },
        take: 5,
      }),

      prisma.supplier.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { mobile: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, name: true, mobile: true },
        take: 5,
      }),

      prisma.invoice.findMany({
        where: {
          companyId,
          OR: [
            { invoiceNo: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, invoiceNo: true, totalAmount: true, status: true },
        take: 5,
      }),

      prisma.sale.findMany({
        where: {
          companyId,
          OR: [
            { invoiceNo: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, invoiceNo: true, grandTotal: true, status: true },
        take: 5,
      }),

      prisma.purchase.findMany({
        where: {
          companyId,
          OR: [
            { billNo: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, billNo: true, grandTotal: true, status: true },
        take: 5,
      }),

      prisma.stockItem.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { sku: { contains: term, mode: "insensitive" } },
          ],
        },
        select: { id: true, name: true, sku: true, quantity: true, sellingPrice: true },
        take: 5,
      }),

      prisma.ledger.findMany({
        where: {
          companyId,
          name: { contains: term, mode: "insensitive" },
        },
        select: { id: true, name: true, type: true, balance: true },
        take: 5,
      }),

      prisma.order.findMany({
        where: {
          companyId,
          orderNo: { contains: term, mode: "insensitive" },
        },
        select: { id: true, orderNo: true, totalAmount: true, status: true },
        take: 5,
      }),

      prisma.quotation.findMany({
        where: {
          companyId,
          quotationNo: { contains: term, mode: "insensitive" },
        },
        select: { id: true, quotationNo: true, totalAmount: true, status: true },
        take: 5,
      }),
    ]);

    const results = [
      ...customers.map((c) => ({ type: "Customer", id: c.id, title: c.name, subtitle: c.mobile, link: "/customers" })),
      ...suppliers.map((s) => ({ type: "Supplier", id: s.id, title: s.name, subtitle: s.mobile, link: "/suppliers" })),
      ...invoices.map((i) => ({ type: "Invoice", id: i.id, title: i.invoiceNo, subtitle: `₹${i.totalAmount} • ${i.status}`, link: "/invoice" })),
      ...sales.map((s) => ({ type: "Sale", id: s.id, title: s.invoiceNo, subtitle: `₹${s.grandTotal} • ${s.status}`, link: "/sales" })),
      ...purchases.map((p) => ({ type: "Purchase", id: p.id, title: p.billNo, subtitle: `₹${p.grandTotal} • ${p.status}`, link: "/purchases" })),
      ...stockItems.map((s) => ({ type: "Stock Item", id: s.id, title: s.name, subtitle: `SKU: ${s.sku} • Qty: ${s.quantity}`, link: "/stockitem" })),
      ...ledgers.map((l) => ({ type: "Ledger", id: l.id, title: l.name, subtitle: `${l.type} • ₹${l.balance}`, link: "/accounts" })),
      ...orders.map((o) => ({ type: "Order", id: o.id, title: o.orderNo, subtitle: `₹${o.totalAmount} • ${o.status}`, link: "/orders" })),
      ...quotations.map((q) => ({ type: "Quotation", id: q.id, title: q.quotationNo, subtitle: `₹${q.totalAmount} • ${q.status}`, link: "/quotations" })),
    ];

    res.status(200).json({
      query: term,
      totalResults: results.length,
      results,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
