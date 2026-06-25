const prisma = require("../config/prisma");

// Get all notifications
exports.getNotifications = async (req, res) => {
  try {
    const { companyId, unreadOnly } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;
    if (unreadOnly === "true") where.isRead = false;

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { companyId, isRead: false },
    });

    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Mark as read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.status(200).json({
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Mark all as read
exports.markAllAsRead = async (req, res) => {
  try {
    const { companyId } = req.body;

    await prisma.notification.updateMany({
      where: { companyId, isRead: false },
      data: { isRead: true },
    });

    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Generate notifications (check for alerts)
exports.generateNotifications = async (req, res) => {
  try {
    const { companyId } = req.body;
    const created = [];

    // 1. Low Stock Alerts
    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
    });

    for (const item of stockItems) {
      if (item.quantity <= item.lowStockThreshold) {
        const existing = await prisma.notification.findFirst({
          where: {
            companyId,
            type: "low_stock",
            title: { contains: item.name },
            isRead: false,
          },
        });

        if (!existing) {
          const notification = await prisma.notification.create({
            data: {
              type: "low_stock",
              title: `Low Stock: ${item.name}`,
              message: `${item.name} has only ${item.quantity} units left (threshold: ${item.lowStockThreshold})`,
              companyId,
            },
          });
          created.push(notification);
        }
      }
    }

    // 2. Pending Payments (unpaid sales)
    const unpaidSales = await prisma.sale.findMany({
      where: { companyId, status: "unpaid" },
      include: { customer: { select: { name: true } } },
    });

    if (unpaidSales.length > 0) {
      const existing = await prisma.notification.findFirst({
        where: {
          companyId,
          type: "pending_payment",
          isRead: false,
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      });

      if (!existing) {
        const totalPending = unpaidSales.reduce(
          (sum, s) => sum + s.grandTotal,
          0
        );
        const notification = await prisma.notification.create({
          data: {
            type: "pending_payment",
            title: `${unpaidSales.length} Pending Payments`,
            message: `Total pending amount: ₹${totalPending.toFixed(2)}`,
            companyId,
          },
        });
        created.push(notification);
      }
    }

    // 3. Overdue Invoices (invoices older than 30 days and unpaid)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const overdueInvoices = await prisma.invoice.findMany({
      where: {
        companyId,
        status: "unpaid",
        invoiceDate: { lte: thirtyDaysAgo },
      },
      include: { customer: { select: { name: true } } },
    });

    for (const invoice of overdueInvoices) {
      const existing = await prisma.notification.findFirst({
        where: {
          companyId,
          type: "overdue_invoice",
          title: { contains: invoice.invoiceNo },
          isRead: false,
        },
      });

      if (!existing) {
        const notification = await prisma.notification.create({
          data: {
            type: "overdue_invoice",
            title: `Overdue Invoice: ${invoice.invoiceNo}`,
            message: `Invoice ${invoice.invoiceNo} for ${invoice.customer.name} (₹${invoice.totalAmount.toFixed(2)}) is overdue`,
            companyId,
          },
        });
        created.push(notification);
      }
    }

    res.status(200).json({
      message: `${created.length} new notifications generated`,
      notifications: created,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.notification.delete({ where: { id } });

    res.status(200).json({ message: "Notification deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
