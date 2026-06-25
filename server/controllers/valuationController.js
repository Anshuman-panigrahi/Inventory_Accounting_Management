const prisma = require("../config/prisma");

// Calculate Inventory Valuation (FIFO, Average Cost, Default)
exports.getValuationReport = async (req, res) => {
  try {
    const { companyId } = req.query;

    if (!companyId) {
      return res.status(400).json({ message: "Company ID is required" });
    }

    // 1. Fetch all stock items
    const stockItems = await prisma.stockItem.findMany({
      where: { companyId },
      include: {
        unit: true,
      },
    });

    const report = [];

    for (const item of stockItems) {
      const currentQty = item.quantity;

      if (currentQty <= 0) {
        report.push({
          id: item.id,
          name: item.name,
          sku: item.sku,
          quantity: 0,
          unit: item.unit.name,
          defaultPrice: item.purchasePrice,
          averageCost: item.purchasePrice,
          averageValuation: 0,
          fifoValuation: 0,
          fifoCost: item.purchasePrice,
        });
        continue;
      }

      // 2. Fetch all purchase items for this stock item sorted by date desc
      const purchaseItems = await prisma.purchaseItem.findMany({
        where: {
          stockItemId: item.id,
          purchase: { companyId },
        },
        include: {
          purchase: true,
        },
        orderBy: {
          purchase: { date: "desc" },
        },
      });

      // ─── Average Cost Calculation ───
      // Total spent / total qty purchased
      let totalPurchaseQty = 0;
      let totalPurchaseCost = 0;

      purchaseItems.forEach((pi) => {
        totalPurchaseQty += pi.quantity;
        totalPurchaseCost += pi.quantity * pi.rate;
      });

      const averageCost = totalPurchaseQty > 0 
        ? totalPurchaseCost / totalPurchaseQty 
        : item.purchasePrice;

      const averageValuation = currentQty * averageCost;

      // ─── FIFO Calculation ───
      // Consume stock from the most recent purchases backwards
      let remainingQty = currentQty;
      let fifoValuation = 0;

      for (const pi of purchaseItems) {
        if (remainingQty <= 0) break;

        const takeQty = Math.min(remainingQty, pi.quantity);
        fifoValuation += takeQty * pi.rate;
        remainingQty -= takeQty;
      }

      // If there is still remaining quantity not covered by purchases, value at default price
      if (remainingQty > 0) {
        fifoValuation += remainingQty * item.purchasePrice;
      }

      const fifoCost = fifoValuation / currentQty;

      report.push({
        id: item.id,
        name: item.name,
        sku: item.sku,
        quantity: currentQty,
        unit: item.unit.name,
        defaultPrice: item.purchasePrice,
        averageCost: parseFloat(averageCost.toFixed(2)),
        averageValuation: parseFloat(averageValuation.toFixed(2)),
        fifoCost: parseFloat(fifoCost.toFixed(2)),
        fifoValuation: parseFloat(fifoValuation.toFixed(2)),
      });
    }

    res.status(200).json(report);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
