const prisma = require("../config/prisma");

exports.getSettings = async (req, res) => {
  try {
    const { companyId } = req.params;

    const settings = await prisma.settings.findMany({
      where: { companyId },
    });

    // Convert to key-value object
    const settingsMap = {};
    settings.forEach((s) => {
      try {
        settingsMap[s.key] = JSON.parse(s.value);
      } catch {
        settingsMap[s.key] = s.value;
      }
    });

    res.status(200).json(settingsMap);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { key, value } = req.body;

    const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value);

    const setting = await prisma.settings.upsert({
      where: {
        companyId_key: {
          companyId,
          key,
        },
      },
      update: {
        value: stringValue,
      },
      create: {
        key,
        value: stringValue,
        companyId,
      },
    });

    res.status(200).json({
      message: "Settings updated successfully",
      setting,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
