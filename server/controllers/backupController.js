const prisma = require("../config/prisma");

// Create Backup
exports.createBackup = async (req, res) => {
  try {
    const { companyId } = req.body;

    // Export all data for the company
    const [
      customers,
      suppliers,
      stockGroups,
      units,
      stockItems,
      sales,
      purchases,
      invoices,
      expenses,
      incomes,
      ledgers,
      cashEntries,
      bankAccounts,
      settings,
    ] = await Promise.all([
      prisma.customer.findMany({ where: { companyId } }),
      prisma.supplier.findMany({ where: { companyId } }),
      prisma.stockGroup.findMany({ where: { companyId } }),
      prisma.unit.findMany({ where: { companyId } }),
      prisma.stockItem.findMany({ where: { companyId } }),
      prisma.sale.findMany({
        where: { companyId },
        include: { items: true },
      }),
      prisma.purchase.findMany({
        where: { companyId },
        include: { items: true },
      }),
      prisma.invoice.findMany({
        where: { companyId },
        include: { items: true },
      }),
      prisma.expense.findMany({ where: { companyId } }),
      prisma.income.findMany({ where: { companyId } }),
      prisma.ledger.findMany({ where: { companyId } }),
      prisma.cashEntry.findMany({ where: { companyId } }),
      prisma.bankAccount.findMany({
        where: { companyId },
        include: { transactions: true },
      }),
      prisma.settings.findMany({ where: { companyId } }),
    ]);

    const backupData = {
      version: "1.0",
      createdAt: new Date().toISOString(),
      companyId,
      data: {
        customers,
        suppliers,
        stockGroups,
        units,
        stockItems,
        sales,
        purchases,
        invoices,
        expenses,
        incomes,
        ledgers,
        cashEntries,
        bankAccounts,
        settings,
      },
    };

    const jsonString = JSON.stringify(backupData);
    const filename = `backup_${new Date().toISOString().split("T")[0]}_${Date.now()}.json`;

    const backup = await prisma.backup.create({
      data: {
        filename,
        size: Buffer.byteLength(jsonString),
        data: jsonString,
        companyId,
      },
    });

    res.status(201).json({
      message: "Backup created successfully",
      backup: {
        id: backup.id,
        filename: backup.filename,
        size: backup.size,
        createdAt: backup.createdAt,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// List Backups
exports.listBackups = async (req, res) => {
  try {
    const { companyId } = req.query;

    const backups = await prisma.backup.findMany({
      where: { companyId },
      select: {
        id: true,
        filename: true,
        size: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json(backups);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Export Backup Data
exports.exportBackup = async (req, res) => {
  try {
    const { id } = req.params;

    const backup = await prisma.backup.findUnique({
      where: { id },
    });

    if (!backup) {
      return res.status(404).json({ message: "Backup not found" });
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${backup.filename}"`
    );
    res.send(backup.data);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Import JSON Data
exports.importData = async (req, res) => {
  try {
    const { data, companyId } = req.body;

    let parsedData;
    if (typeof data === "string") {
      parsedData = JSON.parse(data);
    } else {
      parsedData = data;
    }

    const importData = parsedData.data || parsedData;
    let imported = {};

    await prisma.$transaction(async (tx) => {
      // Import in dependency order
      if (importData.customers && importData.customers.length > 0) {
        for (const c of importData.customers) {
          await tx.customer.upsert({
            where: { id: c.id },
            update: { name: c.name, mobile: c.mobile, address: c.address },
            create: { ...c, companyId },
          });
        }
        imported.customers = importData.customers.length;
      }

      if (importData.suppliers && importData.suppliers.length > 0) {
        for (const s of importData.suppliers) {
          await tx.supplier.upsert({
            where: { id: s.id },
            update: { name: s.name, mobile: s.mobile, address: s.address },
            create: { ...s, companyId },
          });
        }
        imported.suppliers = importData.suppliers.length;
      }

      if (importData.stockGroups && importData.stockGroups.length > 0) {
        for (const sg of importData.stockGroups) {
          await tx.stockGroup.upsert({
            where: { id: sg.id },
            update: { name: sg.name },
            create: { ...sg, companyId },
          });
        }
        imported.stockGroups = importData.stockGroups.length;
      }

      if (importData.units && importData.units.length > 0) {
        for (const u of importData.units) {
          await tx.unit.upsert({
            where: { id: u.id },
            update: { name: u.name },
            create: { ...u, companyId },
          });
        }
        imported.units = importData.units.length;
      }
    });

    res.status(200).json({
      message: "Data imported successfully",
      imported,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Delete Backup
exports.deleteBackup = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.backup.delete({ where: { id } });

    res.status(200).json({ message: "Backup deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
