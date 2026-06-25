const prisma = require("../config/prisma");

exports.createCompany = async (req, res) => {
  try {
    const { companyName, address, phone, financialYear, state } = req.body;

    const company = await prisma.company.create({
      data: {
        companyName,
        address,
        phone,
        financialYear,
        state,
        userId: req.user.id,
      },
    });

    res.status(201).json({
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      where: { userId: req.user.id },
      orderBy: { companyName: "asc" },
    });

    res.status(200).json(companies);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;

    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.status(200).json(company);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName, address, phone, financialYear, state } = req.body;

    const company = await prisma.company.update({
      where: { id },
      data: {
        ...(companyName && { companyName }),
        ...(address && { address }),
        ...(phone && { phone }),
        ...(financialYear && { financialYear }),
        ...(state && { state }),
      },
    });

    res.status(200).json({
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.company.delete({ where: { id } });

    res.status(200).json({ message: "Company deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};