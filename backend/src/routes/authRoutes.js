const express = require("express");
const router = express.Router();
const {
  registerHospitalAdmin,
  registerPatient,
  login,
} = require("../controllers/authController");

router.post("/register-hospital", registerHospitalAdmin);
router.post("/register-patient", registerPatient);
router.post("/login", login);

module.exports = router;