const prisma = require("../config/prisma");

// ─── Credit Notes (Customers) ────────────────────────────────

exports.createCreditNote = async (req, res) => {
  try {
    const { noteNo, customerId, companyId, date, amount, reason } = req.body;

    const creditNote = await prisma.$transaction(async (tx) => {
      // 1. Create Credit Note record
      const note = await tx.creditNote.create({
        data: {
          noteNo,
          date: date ? new Date(date) : new Date(),
          amount: parseFloat(amount),
          reason,
          status: "adjusted",
          customerId,
          companyId,
        },
      });

      // 2. Adjust Customer Outstanding Balance (outstandingBalance is money they owe us, so credit note reduces it)
      await tx.customer.update({
        where: { id: customerId },
        data: {
          outstandingBalance: { decrement: parseFloat(amount) },
        },
      });

      return note;
    });

    res.status(201).json({
      message: "Credit Note created and customer balance adjusted successfully",
      creditNote,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getCreditNotes = async (req, res) => {
  try {
    const { companyId } = req.query;
    const notes = await prisma.creditNote.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { date: "desc" },
    });
    res.status(200).json(notes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// ─── Debit Notes (Suppliers) ─────────────────────────────────

exports.createDebitNote = async (req, res) => {
  try {
    const { noteNo, supplierId, companyId, date, amount, reason } = req.body;

    const debitNote = await prisma.$transaction(async (tx) => {
      // 1. Create Debit Note record
      const note = await tx.debitNote.create({
        data: {
          noteNo,
          date: date ? new Date(date) : new Date(),
          amount: parseFloat(amount),
          reason,
          status: "adjusted",
          supplierId,
          companyId,
        },
      });

      // 2. Adjust Supplier Outstanding Dues (outstandingDues is money we owe them, so debit note reduces it)
      await tx.supplier.update({
        where: { id: supplierId },
        data: {
          outstandingDues: { decrement: parseFloat(amount) },
        },
      });

      return note;
    });

    res.status(201).json({
      message: "Debit Note created and supplier dues adjusted successfully",
      debitNote,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getDebitNotes = async (req, res) => {
  try {
    const { companyId } = req.query;
    const notes = await prisma.debitNote.findMany({
      where: { companyId },
      include: { supplier: true },
      orderBy: { date: "desc" },
    });
    res.status(200).json(notes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
