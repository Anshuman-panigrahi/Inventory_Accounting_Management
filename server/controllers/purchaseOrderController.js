const prisma = require("../config/prisma");

// Create Purchase Order
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { orderNo, supplierId, companyId, orderDate, items } = req.body;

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

    const purchaseOrder = await prisma.purchaseOrder.create({
      data: {
        orderNo,
        orderDate: orderDate ? new Date(orderDate) : new Date(),
        totalAmount,
        status: "draft",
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

    res.status(201).json({
      message: "Purchase Order created successfully",
      purchaseOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all Purchase Orders
exports.getPurchaseOrders = async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;

    const purchaseOrders = await prisma.purchaseOrder.findMany({
      where,
      include: {
        supplier: true,
        _count: { select: { items: true } },
      },
      orderBy: { orderDate: "desc" },
    });

    res.status(200).json(purchaseOrders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Purchase Order by ID
exports.getPurchaseOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const purchaseOrder = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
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

    if (!purchaseOrder) {
      return res.status(404).json({ message: "Purchase Order not found" });
    }

    res.status(200).json(purchaseOrder);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Approve Purchase Order
exports.approvePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const purchaseOrder = await prisma.purchaseOrder.update({
      where: { id },
      data: { status: "approved" },
    });
    res.status(200).json({ message: "Purchase Order approved successfully", purchaseOrder });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Convert Purchase Order to Purchase
exports.convertToPurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const { billNo } = req.body; // Supplier's bill number

    if (!billNo) {
      return res.status(400).json({ message: "Bill number is required" });
    }

    const purchaseOrder = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!purchaseOrder) {
      return res.status(404).json({ message: "Purchase Order not found" });
    }

    if (purchaseOrder.status !== "approved") {
      return res.status(400).json({ message: "Only approved Purchase Orders can be converted to Purchases." });
    }

    const processedItems = purchaseOrder.items.map((item) => {
      const amount = item.quantity * item.rate;
      return {
        stockItemId: item.stockItemId,
        quantity: item.quantity,
        rate: item.rate,
        amount,
        gstRate: 0,
      };
    });

    const purchase = await prisma.$transaction(async (tx) => {
      // 1. Create the Purchase record
      const newPurchase = await tx.purchase.create({
        data: {
          billNo,
          date: new Date(),
          subtotal: purchaseOrder.totalAmount,
          cgst: 0,
          sgst: 0,
          igst: 0,
          totalGst: 0,
          grandTotal: purchaseOrder.totalAmount,
          status: "unpaid",
          supplierId: purchaseOrder.supplierId,
          companyId: purchaseOrder.companyId,
          items: {
            create: processedItems,
          },
        },
      });

      // 2. Increment Stock & Create movement logs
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
            reference: `Purchase: ${billNo} (Converted from PO: ${purchaseOrder.orderNo})`,
            stockItemId: item.stockItemId,
            companyId: purchaseOrder.companyId,
          },
        });
      }

      // 3. Update Purchase Order status
      await tx.purchaseOrder.update({
        where: { id },
        data: { status: "converted" },
      });

      return newPurchase;
    });

    res.status(201).json({
      message: "Purchase Order successfully converted to Purchase",
      purchase,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
