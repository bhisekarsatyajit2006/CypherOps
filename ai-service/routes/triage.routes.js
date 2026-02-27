const express = require("express");
const router = express.Router();

const { triagePrediction } = require("../controllers/triage.controller");

router.post("/", triagePrediction);

module.exports = router;