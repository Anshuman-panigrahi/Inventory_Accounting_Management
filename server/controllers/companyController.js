const prisma = require("../config/prisma");

exports.createCompany = async (req, res) => {
  try {
    console.log("req.user:", req.user);
    console.log("req.userId:", req.userId);

    const { companyName, address, phone, financialYear, state } = req.body;

    const company = await prisma.company.create({
      data: {
        companyName,
        address,
        phone,
        financialYear,
        state,
        userId: req.user.id
      }
    });

    res.status(201).json({
      message: "Company created successfully",
      company
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });
  }
};