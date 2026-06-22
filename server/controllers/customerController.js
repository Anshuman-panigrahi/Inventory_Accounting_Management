const prisma = require("../config/prisma");

exports.createCustomer = async (req, res) => {
  try {

    const {
      name,
      mobile,
      address,
      outstandingBalance,
      companyId
    } = req.body;

    const customer = await prisma.customer.create({
      data: {
        name,
        mobile,
        address,
        outstandingBalance,
        companyId
      }
    });

    res.status(201).json({
      message: "Customer created successfully",
      customer
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};