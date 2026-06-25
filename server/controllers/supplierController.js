const prisma = require("../config/prisma");

exports.createSupplier = async (req, res) => {
  try {
    const { name, mobile, address, outstandingDues, companyId } = req.body;

    const supplier = await prisma.supplier.create({
      data: {
        name,
        mobile,
        address,
        outstandingDues: parseFloat(outstandingDues) || 0,
        companyId,
      },
    });

    res.status(201).json({
      message: "Supplier created successfully",
      supplier,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getSuppliers = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;

    const suppliers = await prisma.supplier.findMany({
      where,
      include: {
        _count: { select: { purchases: true } },
      },
      orderBy: { name: "asc" },
    });

    res.status(200).json(suppliers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;

    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        purchases: { orderBy: { date: "desc" }, take: 10 },
      },
    });

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.status(200).json(supplier);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, mobile, address, outstandingDues } = req.body;

    const supplier = await prisma.supplier.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(mobile && { mobile }),
        ...(address && { address }),
        ...(outstandingDues !== undefined && {
          outstandingDues: parseFloat(outstandingDues),
        }),
      },
    });

    res.status(200).json({
      message: "Supplier updated successfully",
      supplier,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.supplier.delete({ where: { id } });

    res.status(200).json({ message: "Supplier deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
