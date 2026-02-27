const Patient = require("../models/Patient");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.registerPatient = async (req, res) => {
  try {
    const { name, mobile, email, password, abhaId } = req.body;

    if (!name || !mobile || !email || !password) {
      return res.status(400).json({ message: "All required fields missing" });
    }

    const existing = await Patient.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const patient = await Patient.create({
      name,
      mobile,
      email,
      password: hashedPassword,
      abhaId,
    });

    res.status(201).json({ message: "Patient registered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;

    const patient = await Patient.findOne({ email });
    if (!patient) return res.status(404).json({ message: "Not found" });

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { patientId: patient._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, patientId: patient._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMockAbhaHistory = async (req, res) => {
  try {
    const { abhaId } = req.params;

    if (!abhaId) {
      return res.status(400).json({ message: "ABHA ID required" });
    }

    res.json({
      abhaId,
      history: [
        { disease: "Diabetes", year: 2022 },
        { disease: "Hypertension", year: 2023 },
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};