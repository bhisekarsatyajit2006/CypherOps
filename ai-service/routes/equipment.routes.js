const express = require("express");
const router = express.Router();

const {
  equipmentRiskPrediction,
} = require("../controllers/equipment.controller");

router.post("/", equipmentRiskPrediction);

module.exports = router;