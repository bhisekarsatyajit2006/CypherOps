const Equipment = require("../models/Equipment");
const Hospital = require("../models/Hospital");

const calculateRisk = (usageHours, downtimeHours) => {
  if (downtimeHours > 20 || usageHours > 1000) return "high";
  if (downtimeHours > 10 || usageHours > 500) return "medium";
  return "low";
};

exports.addEquipment = async (req, res) => {
  try {
    const { hospitalId, name } = req.body;

    if (!hospitalId || !name) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const equipment = await Equipment.create({
      name,
      hospital: hospital._id,
    });

    res.status(201).json({ message: "Equipment added", equipment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateEquipmentStatus = async (req, res) => {
  try {
    const { equipmentId, status, usageHours, downtimeHours } = req.body;

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    if (status) equipment.status = status;
    if (usageHours !== undefined) equipment.usageHours = usageHours;
    if (downtimeHours !== undefined) equipment.downtimeHours = downtimeHours;

    equipment.riskLevel = calculateRisk(
      equipment.usageHours,
      equipment.downtimeHours
    );

    await equipment.save();

    res.json({
      message: "Equipment updated",
      riskLevel: equipment.riskLevel,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getHospitalEquipment = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const equipment = await Equipment.find({
      hospital: hospital._id,
    });

    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};