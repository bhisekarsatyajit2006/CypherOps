const Hospital = require("../models/Hospital");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

/**
 * Generate random 8 character password
 */
const generatePassword = () => {
  return Math.random().toString(36).slice(-8);
};

/**
 * Register Hospital
 * Generates hospitalId and password automatically
 */
exports.registerHospital = async (req, res) => {
  try {
    const { name, address, contactNumber, totalBeds } = req.body;

    if (!name || !address || !contactNumber) {
      return res.status(400).json({
        message: "Name, address and contact number are required",
      });
    }

    const existingHospital = await Hospital.findOne({ contactNumber });
    if (existingHospital) {
      return res.status(400).json({
        message: "Hospital already registered with this contact number",
      });
    }

    const hospitalId = "HOSP-" + uuidv4().slice(0, 6).toUpperCase();
    const plainPassword = generatePassword();

    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const beds = Number(totalBeds) || 0;

    const hospital = await Hospital.create({
      name,
      address,
      contactNumber,
      hospitalId,
      password: hashedPassword,
      totalBeds: beds,
      availableBeds: beds,
    });

    res.status(201).json({
      message: "Hospital registered successfully",
      hospitalId: hospital.hospitalId,
      password: plainPassword, // shown only once
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get All Hospitals (For Patient App)
 */
exports.getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find().select(
      "name address contactNumber totalBeds availableBeds hospitalId"
    );

    res.status(200).json(hospitals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch hospitals",
      error: error.message,
    });
  }
};

/**
 * Hospital Admin Dashboard
 */
exports.getHospitalDashboard = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const doctorCount = await Doctor.countDocuments({
      hospital: hospital._id,
    });

    const occupiedBeds =
      hospital.totalBeds - hospital.availableBeds;

    res.status(200).json({
      hospitalName: hospital.name,
      totalBeds: hospital.totalBeds,
      availableBeds: hospital.availableBeds,
      occupiedBeds,
      doctorCount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load dashboard",
      error: error.message,
    });
  }
};