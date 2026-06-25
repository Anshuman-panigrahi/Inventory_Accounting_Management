const prisma = require("../config/prisma");

exports.createCustomer = async (req, res) => {
  try {
    const { name, mobile, address, outstandingBalance, companyId } = req.body;

    const customer = await prisma.customer.create({
      data: {
        name,
        mobile,
        address,
        outstandingBalance: parseFloat(outstandingBalance) || 0,
        companyId,
      },
    });

    res.status(201).json({
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const { companyId } = req.query;

    const where = {};
    if (companyId) where.companyId = companyId;

    const customers = await prisma.customer.findMany({
      where,
      include: {
        _count: { select: { sales: true, invoices: true } },
      },
      orderBy: { name: "asc" },
    });

    res.status(200).json(customers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        sales: { orderBy: { date: "desc" }, take: 10 },
        invoices: { orderBy: { invoiceDate: "desc" }, take: 10 },
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.status(200).json(customer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, mobile, address, outstandingBalance } = req.body;

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(mobile && { mobile }),
        ...(address && { address }),
        ...(outstandingBalance !== undefined && {
          outstandingBalance: parseFloat(outstandingBalance),
        }),
      },
    });

    res.status(200).json({
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.customer.delete({ where: { id } });

    res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};