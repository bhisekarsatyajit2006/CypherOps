const express = require("express");
const router = express.Router();
const {
  addEquipment,
  updateEquipmentStatus,
  getHospitalEquipment,
} = require("../controllers/equipmentController");

router.post("/add", addEquipment);
router.put("/update", updateEquipmentStatus);
router.get("/hospital/:hospitalId", getHospitalEquipment);

module.exports = router;