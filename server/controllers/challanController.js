const prisma = require("../config/prisma");

// Create Delivery Challan
exports.createChallan = async (req, res) => {
  try {
    const { challanNo, customerId, companyId, challanDate, items } = req.body;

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

    const challan = await prisma.$transaction(async (tx) => {
      const newChallan = await tx.deliveryChallan.create({
        data: {
          challanNo,
          challanDate: challanDate ? new Date(challanDate) : new Date(),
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

      // Deduct Stock immediately & Log movement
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
            reference: `Challan: ${challanNo}`,
            stockItemId: item.stockItemId,
            companyId,
          },
        });
      }

      return newChallan;
    });

    res.status(201).json({
      message: "Delivery Challan generated successfully",
      challan,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all Delivery Challans
exports.getChallans = async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const where = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;

    const challans = await prisma.deliveryChallan.findMany({
      where,
      include: {
        customer: true,
        _count: { select: { items: true } },
      },
      orderBy: { challanDate: "desc" },
    });

    res.status(200).json(challans);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Delivery Challan by ID
exports.getChallanById = async (req, res) => {
  try {
    const { id } = req.params;
    const challan = await prisma.deliveryChallan.findUnique({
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

    if (!challan) {
      return res.status(404).json({ message: "Delivery Challan not found" });
    }

    res.status(200).json(challan);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Update status (e.g. Delivered, Cancelled)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // delivered, cancelled, pending

    const oldChallan = await prisma.deliveryChallan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!oldChallan) {
      return res.status(404).json({ message: "Challan not found" });
    }

    if (oldChallan.status === "cancelled") {
      return res.status(400).json({ message: "Cannot update status of a cancelled challan" });
    }

    const challan = await prisma.$transaction(async (tx) => {
      // If status changed to cancelled, restore stock
      if (status === "cancelled") {
        for (const item of oldChallan.items) {
          await tx.stockItem.update({
            where: { id: item.stockItemId },
            data: { quantity: { increment: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              type: "stock_in",
              quantity: item.quantity,
              reference: `Challan Cancelled: ${oldChallan.challanNo}`,
              stockItemId: item.stockItemId,
              companyId: oldChallan.companyId,
            },
          });
        }
      }

      return await tx.deliveryChallan.update({
        where: { id },
        data: { status },
      });
    });

    res.status(200).json({ message: "Challan status updated successfully", challan });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
