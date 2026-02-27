const Doctor = require("../models/Doctor");
const Hospital = require("../models/Hospital");
const Appointment = require("../models/Appointment");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/**
 * Register Doctor (using Hospital credentials)
 */
exports.registerDoctor = async (req, res) => {
  try {
    const { hospitalId, hospitalPassword, name, specialization, password } =
      req.body;

    if (!hospitalId || !hospitalPassword || !name || !specialization || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const validHospitalPassword = await bcrypt.compare(
      hospitalPassword,
      hospital.password
    );

    if (!validHospitalPassword) {
      return res.status(401).json({ message: "Invalid hospital credentials" });
    }

    // Prevent duplicate doctor name in same hospital
    const existingDoctor = await Doctor.findOne({
      name: name.trim(),
      hospital: hospital._id,
    });

    if (existingDoctor) {
      return res.status(400).json({
        message: "Doctor with same name already exists in this hospital",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = await Doctor.create({
      name: name.trim(),
      specialization,
      hospital: hospital._id,
      password: hashedPassword,
    });

    hospital.doctors.push(doctor._id);
    await hospital.save();

    return res.status(201).json({
      message: "Doctor registered successfully",
      doctorId: doctor._id,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Doctor Login
 */
exports.loginDoctor = async (req, res) => {
  try {
    const { hospitalId, name, password } = req.body;

    if (!hospitalId || !name || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const doctor = await Doctor.findOne({
      name: name.trim(),
      hospital: hospital._id,
    });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const validPassword = await bcrypt.compare(password, doctor.password);

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { doctorId: doctor._id, role: "doctor" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Login successful",
      token,
      doctorId: doctor._id,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Get Doctors by Hospital (for Patient app)
 */
exports.getDoctorsByHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const doctors = await Doctor.find({
      hospital: hospital._id,
    }).select("name specialization");

    return res.json(doctors);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Doctor Dashboard
 * Shows:
 * - Waiting queue
 * - Completed today
 * - Average consultation time (last 5)
 * - Available beds
 */
exports.getDoctorDashboard = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId).populate("hospital");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const waitingPatients = await Appointment.countDocuments({
      doctor: doctorId,
      status: "waiting",
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const completedToday = await Appointment.countDocuments({
      doctor: doctorId,
      status: "completed",
      completedAt: { $gte: todayStart },
    });

    const lastFive = await Appointment.find({
      doctor: doctorId,
      status: "completed",
    })
      .sort({ completedAt: -1 })
      .limit(5);

    let avgTime = 10; // default fallback

    if (lastFive.length > 0) {
      const totalTime = lastFive.reduce(
        (sum, appt) => sum + (appt.completionTime || 10),
        0
      );
      avgTime = totalTime / lastFive.length;
    }

    return res.json({
      doctorName: doctor.name,
      specialization: doctor.specialization,
      waitingPatients,
      completedToday,
      averageConsultationTime: Math.round(avgTime),
      availableBeds: doctor.hospital.availableBeds,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};