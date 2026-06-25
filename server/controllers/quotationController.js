const prisma = require("../config/prisma");

// Create Quotation
exports.createQuotation = async (req, res) => {
  try {
    const { quotationNo, customerId, companyId, quotationDate, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "At least one item is required" });
    }

    let totalAmount = 0;
    const processedItems = items.map((item) => {
      const amount = item.quantity * item.rate;
      totalAmount += amount;
      return {
        stockItemId: item.stockItemId,
        quantity: parseInt(item.quantity),
        rate: parseFloat(item.rate),
        amount,
      };
    });

    const quotation = await prisma.quotation.create({
      data: {
        quotationNo,
        quotationDate: quotationDate ? new Date(quotationDate) : new Date(),
        totalAmount,
        status: "draft",
        customerId,
        companyId,
        items: {
          create: processedItems,
        },
      },
      include: {
        items: { include: { stockItem: true } },
        customer: true,
      },
    });

    res.status(201).json({
      message: "Quotation created successfully",
      quotation,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all Quotations
exports.getQuotations = async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;

    const quotations = await prisma.quotation.findMany({
      where,
      include: {
        customer: true,
        _count: { select: { items: true } },
      },
      orderBy: { quotationDate: "desc" },
    });

    res.status(200).json(quotations);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Quotation by ID
exports.getQuotationById = async (req, res) => {
  try {
    const { id } = req.params;
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        customer: true,
        company: true,
        items: {
          include: {
            stockItem: {
              include: { unit: true },
            },
          },
        },
      },
    });

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    res.status(200).json(quotation);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Convert Quotation to Sales Order
exports.convertToOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderNo } = req.body; // User provides orderNo

    if (!orderNo) {
      return res.status(400).json({ message: "Order number is required" });
    }

    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    if (quotation.status === "converted") {
      return res.status(400).json({ message: "Quotation is already converted to an order." });
    }

    const processedItems = quotation.items.map((item) => {
      const amount = item.quantity * item.rate;
      return {
        stockItemId: item.stockItemId,
        quantity: item.quantity,
        rate: item.rate,
        amount,
      };
    });

    const order = await prisma.$transaction(async (tx) => {
      // 1. Create Sales Order
      const newOrder = await tx.order.create({
        data: {
          orderNo,
          orderDate: new Date(),
          totalAmount: quotation.totalAmount,
          status: "pending",
          customerId: quotation.customerId,
          companyId: quotation.companyId,
          items: {
            create: processedItems,
          },
        },
      });

      // 2. Mark quotation as converted
      await tx.quotation.update({
        where: { id },
        data: { status: "converted" },
      });

      return newOrder;
    });

    res.status(201).json({
      message: "Quotation converted to Sales Order successfully",
      order,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
