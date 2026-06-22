const prisma = require("../config/prisma");

exports.createSupplier = async (req, res) => {
  try {

    const {
      name,
      mobile,
      address,
      outstandingDues,
      companyId
    } = req.body;

    const supplier = await prisma.supplier.create({
      data: {
        name,
        mobile,
        address,
        outstandingDues,
        companyId
      }
    });

    res.status(201).json({
      message: "Supplier created successfully",
      supplier
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};
