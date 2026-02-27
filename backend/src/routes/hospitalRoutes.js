const express = require("express");
const router = express.Router();

const {
  registerHospital,
  getAllHospitals,
  getHospitalDashboard,
} = require("../controllers/hospitalController");

/**
 * @route   POST /api/hospital/register
 * @desc    Register new hospital (Admin creates account)
 */
router.post("/register", registerHospital);

/**
 * @route   GET /api/hospital
 * @desc    Get all hospitals (Patient listing)
 */
router.get("/", getAllHospitals);

/**
 * @route   GET /api/hospital/dashboard/:hospitalId
 * @desc    Hospital admin dashboard
 */
router.get("/dashboard/:hospitalId", getHospitalDashboard);

module.exports = router;