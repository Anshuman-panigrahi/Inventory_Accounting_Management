const prisma = require("../config/prisma");

// Create Invoice
exports.createInvoice = async (req, res) => {
  try {
    const { invoiceNo, customerId, companyId, invoiceDate, items, status } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "At least one item is required" });
    }

    let totalAmount = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    const processedItems = items.map((item) => {
      const amount = item.quantity * item.rate;
      const gstRate = item.gstRate || 0;
      const gstAmount = (amount * gstRate) / 100;
      totalCgst += gstAmount / 2;
      totalSgst += gstAmount / 2;
      totalAmount += amount;

      return {
        stockItemId: item.stockItemId,
        quantity: parseInt(item.quantity),
        rate: parseFloat(item.rate),
        amount,
        gstRate,
      };
    });

    const totalGst = totalCgst + totalSgst + totalIgst;
    const grandTotal = totalAmount + totalGst;

    const invoice = await prisma.$transaction(async (tx) => {
      const newInvoice = await tx.invoice.create({
        data: {
          invoiceNo,
          invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
          totalAmount: grandTotal,
          cgst: totalCgst,
          sgst: totalSgst,
          igst: totalIgst,
          totalGst,
          status: status || "unpaid",
          customerId,
          companyId,
          items: {
            create: processedItems,
          },
        },
        include: {
          items: { include: { stockItem: true } },
          customer: true,
          company: true,
        },
      });

      // Deduct stock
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
            reference: `Invoice: ${invoiceNo}`,
            stockItemId: item.stockItemId,
            companyId,
          },
        });
      }

      return newInvoice;
    });

    res.status(201).json({
      message: "Invoice created successfully",
      invoice,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all invoices
exports.getInvoices = async (req, res) => {
  try {
    const { companyId, status, startDate, endDate } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    if (startDate && endDate) {
      where.invoiceDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        _count: { select: { items: true } },
      },
      orderBy: { invoiceDate: "desc" },
    });

    res.status(200).json(invoices);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get invoice by ID
exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.invoice.findUnique({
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

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.status(200).json(invoice);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get next auto-sequence invoice number
exports.getNextNumber = async (req, res) => {
  try {
    const { companyId } = req.query;
    if (!companyId) {
      return res.status(400).json({ message: "companyId is required" });
    }
    const count = await prisma.invoice.count({
      where: { companyId }
    });
    const nextNumber = `INV-${String(count + 1).padStart(4, "0")}`;
    res.status(200).json({ nextNumber });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Update invoice
exports.updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, customerId, invoiceDate, items } = req.body;

    // If items are not provided, do a simple update (e.g. status only)
    if (!items) {
      const invoice = await prisma.invoice.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...(customerId && { customerId }),
          ...(invoiceDate && { invoiceDate: new Date(invoiceDate) }),
        },
        include: {
          customer: true,
          items: { include: { stockItem: true } },
        },
      });
      return res.status(200).json({
        message: "Invoice updated successfully",
        invoice,
      });
    }

    // Fetch original invoice to check items and companyId
    const originalInvoice = await prisma.invoice.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!originalInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const companyId = originalInvoice.companyId;
    const invoiceNo = originalInvoice.invoiceNo;

    let totalAmount = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    const processedItems = items.map((item) => {
      const amount = item.quantity * item.rate;
      const gstRate = item.gstRate || 0;
      const gstAmount = (amount * gstRate) / 100;
      totalCgst += gstAmount / 2;
      totalSgst += gstAmount / 2;
      totalAmount += amount;

      return {
        stockItemId: item.stockItemId,
        quantity: parseInt(item.quantity),
        rate: parseFloat(item.rate),
        amount,
        gstRate,
      };
    });

    const totalGst = totalCgst + totalSgst + totalIgst;
    const grandTotal = totalAmount + totalGst;

    const updatedInvoice = await prisma.$transaction(async (tx) => {
      // 1. Restore original stock levels and delete original stock movement records
      for (const item of originalInvoice.items) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: { quantity: { increment: item.quantity } },
        });
      }
      await tx.stockMovement.deleteMany({
        where: {
          companyId,
          reference: `Invoice: ${invoiceNo}`,
        },
      });

      // 2. Delete original line items
      await tx.invoiceItem.deleteMany({
        where: { invoiceId: id },
      });

      // 3. Update the invoice header details
      const newInvoice = await tx.invoice.update({
        where: { id },
        data: {
          invoiceDate: invoiceDate ? new Date(invoiceDate) : originalInvoice.invoiceDate,
          totalAmount: grandTotal,
          cgst: totalCgst,
          sgst: totalSgst,
          igst: totalIgst,
          totalGst,
          status: status || originalInvoice.status,
          customerId: customerId || originalInvoice.customerId,
          items: {
            create: processedItems,
          },
        },
        include: {
          items: { include: { stockItem: true } },
          customer: true,
          company: true,
        },
      });

      // 4. Deduct new stock levels and insert new stock movement records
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
            reference: `Invoice: ${invoiceNo}`,
            stockItemId: item.stockItemId,
            companyId,
          },
        });
      }

      return newInvoice;
    });

    res.status(200).json({
      message: "Invoice updated successfully",
      invoice: updatedInvoice,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete invoice
exports.deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    await prisma.$transaction(async (tx) => {
      // Restore stock
      for (const item of invoice.items) {
        await tx.stockItem.update({
          where: { id: item.stockItemId },
          data: { quantity: { increment: item.quantity } },
        });
      }

      await tx.invoice.delete({ where: { id } });
    });

    res.status(200).json({ message: "Invoice deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
