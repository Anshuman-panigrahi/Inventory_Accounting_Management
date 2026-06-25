const prisma = require("../config/prisma");

// Create Purchase with items, GST calculation, and stock increment
exports.createPurchase = async (req, res) => {
  try {
    const { billNo, supplierId, companyId, date, items, status, notes } = req.body;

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

    const purchase = await prisma.$transaction(async (tx) => {
      const newPurchase = await tx.purchase.create({
        data: {
          billNo,
          date: date ? new Date(date) : new Date(),
          subtotal,
          cgst: totalCgst,
          sgst: totalSgst,
          igst: totalIgst,
          totalGst,
          grandTotal,
          status: status || "unpaid",
          notes,
          supplierId,
          companyId,
          items: {
            create: processedItems,
          },
        },
        include: {
          items: { include: { stockItem: true } },
          supplier: true,
        },
      });

      // Increment stock for each item
      for (const item of processedItems) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: {
            quantity: { increment: item.quantity },
            lastMovementDate: new Date(),
          },
        });

        await tx.stockMovement.create({
          data: {
            type: "stock_in",
            quantity: item.quantity,
            reference: `Purchase: ${billNo}`,
            stockItemId: item.stockItemId,
            companyId,
          },
        });
      }

      return newPurchase;
    });

    res.status(201).json({
      message: "Purchase created successfully",
      purchase,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all purchases
exports.getPurchases = async (req, res) => {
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

    const purchases = await prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        items: { include: { stockItem: true } },
      },
      orderBy: { date: "desc" },
    });

    const total = purchases.reduce((sum, p) => sum + p.grandTotal, 0);

    res.status(200).json({ purchases, total });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get purchase by ID
exports.getPurchaseById = async (req, res) => {
  try {
    const { id } = req.params;

    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        items: { include: { stockItem: true } },
        company: true,
      },
    });

    if (!purchase) {
      return res.status(404).json({ message: "Purchase not found" });
    }

    res.status(200).json(purchase);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Update purchase
exports.updatePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const purchase = await prisma.purchase.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
      },
      include: {
        supplier: true,
        items: { include: { stockItem: true } },
      },
    });

    res.status(200).json({
      message: "Purchase updated successfully",
      purchase,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete purchase (restore stock)
exports.deletePurchase = async (req, res) => {
  try {
    const { id } = req.params;

    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!purchase) {
      return res.status(404).json({ message: "Purchase not found" });
    }

    await prisma.$transaction(async (tx) => {
      for (const item of purchase.items) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: { quantity: { decrement: item.quantity } },
        });
      }

      await tx.purchase.delete({ where: { id } });
    });

    res.status(200).json({ message: "Purchase deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
