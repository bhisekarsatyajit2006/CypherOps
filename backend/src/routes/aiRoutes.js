const express = require("express");
const router = express.Router();

const {
  chatBot,
  symptomCheck,
  dischargePrediction,
  equipmentRisk,
} = require("../controllers/aiController");

router.post("/chat", chatBot);
router.post("/symptom-check", symptomCheck);
router.post("/discharge", dischargePrediction);
router.post("/equipment-risk", equipmentRisk);

module.exports = router;