const express = require("express");
const router = express.Router();

const {
  registerDoctor,
  loginDoctor,
  getDoctorsByHospital,
  getDoctorDashboard,
} = require("../controllers/doctorController");

// Register Doctor (using hospital credentials)
router.post("/register", registerDoctor);

// Doctor Login
router.post("/login", loginDoctor);

// Get all doctors by hospitalId (for patient side)
router.get("/hospital/:hospitalId", getDoctorsByHospital);

// Doctor Dashboard
router.get("/dashboard/:doctorId", getDoctorDashboard);

module.exports = router;