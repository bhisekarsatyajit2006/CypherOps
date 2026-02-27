const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const User = require("../models/User");
const Hospital = require("../models/Hospital");

/* Register Hospital Admin */
exports.registerHospitalAdmin = async (req, res) => {
  try {
    const { hospitalName, address, contactNumber, totalBeds } = req.body;

    if (!hospitalName || !address || !contactNumber || !totalBeds) {
      return res.status(400).json({ message: "All fields required" });
    }

    const hospitalCode = uuidv4().slice(0, 8);
    const randomPassword = Math.random().toString(36).slice(-8);

    const hospital = await Hospital.create({
      name: hospitalName,
      address,
      contactNumber,
      totalBeds,
      availableBeds: totalBeds,
      hospitalCode,
    });

    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const admin = await User.create({
      name: hospitalName + " Admin",
      mobile: contactNumber,
      password: hashedPassword,
      role: "admin",
      hospital: hospital._id,
    });

    res.status(201).json({
      message: "Hospital Registered Successfully",
      hospitalCode,
      adminPassword: randomPassword,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* Register Patient */
exports.registerPatient = async (req, res) => {
  try {
    const { name, mobile, password, abhaId } = req.body;

    if (!name || !mobile || !password) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      mobile,
      password: hashedPassword,
      role: "patient",
      abhaId,
    });

    res.status(201).json({ message: "Patient Registered Successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* Login */
exports.login = async (req, res) => {
  try {
    const { mobile, password } = req.body;

    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      role: user.role,
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};