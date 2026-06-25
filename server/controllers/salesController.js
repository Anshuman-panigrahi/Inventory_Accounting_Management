const prisma = require("../config/prisma");

// Create Sale with items, GST calculation, and stock deduction
exports.createSale = async (req, res) => {
  try {
    const { invoiceNo, customerId, companyId, date, items, status, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "At least one item is required" });
    }

    // Calculate totals
    let subtotal = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    const processedItems = items.map((item) => {
      const amount = item.quantity * item.rate;
      const gstRate = item.gstRate || 0;
      const gstAmount = (amount * gstRate) / 100;
      const cgst = gstAmount / 2;
      const sgst = gstAmount / 2;

      subtotal += amount;
      totalCgst += cgst;
      totalSgst += sgst;

      return {
        stockItemId: item.stockItemId,
        quantity: parseInt(item.quantity),
        rate: parseFloat(item.rate),
        amount,
        gstRate,
      };
    });

    const totalGst = totalCgst + totalSgst + totalIgst;
    const grandTotal = subtotal + totalGst;

    // Create sale with items in a transaction
    const sale = await prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          invoiceNo,
          date: date ? new Date(date) : new Date(),
          subtotal,
          cgst: totalCgst,
          sgst: totalSgst,
          igst: totalIgst,
          totalGst,
          grandTotal,
          status: status || "unpaid",
          notes,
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

      // Deduct stock for each item
      for (const item of processedItems) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: {
            quantity: { decrement: item.quantity },
            lastMovementDate: new Date(),
          },
        });

        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            type: "stock_out",
            quantity: item.quantity,
            reference: `Sale: ${invoiceNo}`,
            stockItemId: item.stockItemId,
            companyId,
          },
        });
      }

      return newSale;
    });

    res.status(201).json({
      message: "Sale created successfully",
      sale,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all sales
exports.getSales = async (req, res) => {
  try {
    const { companyId, startDate, endDate, status } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        customer: true,
        items: { include: { stockItem: true } },
      },
      orderBy: { date: "desc" },
    });

    const total = sales.reduce((sum, s) => sum + s.grandTotal, 0);

    res.status(200).json({ sales, total });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get sale by ID
exports.getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        items: { include: { stockItem: true } },
        company: true,
      },
    });

    if (!sale) {
      return res.status(404).json({ message: "Sale not found" });
    }

    res.status(200).json(sale);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Update sale
exports.updateSale = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const sale = await prisma.sale.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
      },
      include: {
        customer: true,
        items: { include: { stockItem: true } },
      },
    });

    res.status(200).json({
      message: "Sale updated successfully",
      sale,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete sale (restore stock)
exports.deleteSale = async (req, res) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!sale) {
      return res.status(404).json({ message: "Sale not found" });
    }

    await prisma.$transaction(async (tx) => {
      // Restore stock
      for (const item of sale.items) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: { quantity: { increment: item.quantity } },
        });
      }

      await tx.sale.delete({ where: { id } });
    });

    res.status(200).json({ message: "Sale deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
