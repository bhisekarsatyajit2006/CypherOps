const express = require("express");
const router = express.Router();
const {
  registerPatient,
  loginPatient,
  getMockAbhaHistory,
} = require("../controllers/patientController");

router.post("/register", registerPatient);
router.post("/login", loginPatient);
router.get("/abha/:abhaId", getMockAbhaHistory);

module.exports = router;