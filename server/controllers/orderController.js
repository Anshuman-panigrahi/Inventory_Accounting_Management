const prisma = require("../config/prisma");

// Create Sales Order
exports.createOrder = async (req, res) => {
  try {
    const { orderNo, customerId, companyId, orderDate, items } = req.body;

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

    const order = await prisma.order.create({
      data: {
        orderNo,
        orderDate: orderDate ? new Date(orderDate) : new Date(),
        totalAmount,
        status: "pending",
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
      message: "Sales Order created successfully",
      order,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all orders
exports.getOrders = async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: true,
        _count: { select: { items: true } },
      },
      orderBy: { orderDate: "desc" },
    });

    res.status(200).json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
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

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(order);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Edit / Update Order
exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, items } = req.body;

    if (items) {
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

      // Simple update by deleting items and recreating them
      await prisma.$transaction(async (tx) => {
        await tx.orderItem.deleteMany({ where: { orderId: id } });
        await tx.order.update({
          where: { id },
          data: {
            status: status || "pending",
            totalAmount,
            items: {
              create: processedItems,
            },
          },
        });
      });
    } else {
      await prisma.order.update({
        where: { id },
        data: { ...(status && { status }) },
      });
    }

    const updated = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    res.status(200).json({
      message: "Order updated successfully",
      order: updated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Cancel Order
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.update({
      where: { id },
      data: { status: "cancelled" },
    });
    res.status(200).json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Convert Order to Invoice
exports.convertToInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { invoiceNo } = req.body; // User passes invoiceNo

    if (!invoiceNo) {
      return res.status(400).json({ message: "Invoice number is required" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "invoiced" || order.status === "cancelled") {
      return res.status(400).json({ message: `Cannot convert order in "${order.status}" status.` });
    }

    const processedItems = order.items.map((item) => {
      const amount = item.quantity * item.rate;
      return {
        stockItemId: item.stockItemId,
        quantity: item.quantity,
        rate: item.rate,
        amount,
        gstRate: 0, // default
      };
    });

    const invoice = await prisma.$transaction(async (tx) => {
      // 1. Create the Invoice
      const newInvoice = await tx.invoice.create({
        data: {
          invoiceNo,
          invoiceDate: new Date(),
          totalAmount: order.totalAmount,
          status: "unpaid",
          customerId: order.customerId,
          companyId: order.companyId,
          items: {
            create: processedItems,
          },
        },
      });

      // 2. Deduct Stock & Create movement logs
      for (const item of processedItems) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: {
            quantity: { decrement: item.quantity },
            lastMovementDate: new Date(),
          },
        });

        await tx.stockMovement.create({
          data: {
            type: "stock_out",
            quantity: item.quantity,
            reference: `Invoice: ${invoiceNo} (Converted from Order: ${order.orderNo})`,
            stockItemId: item.stockItemId,
            companyId: order.companyId,
          },
        });
      }

      // 3. Update Order status
      await tx.order.update({
        where: { id },
        data: { status: "invoiced" },
      });

      return newInvoice;
    });

    res.status(201).json({
      message: "Order successfully converted to Invoice",
      invoice,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
