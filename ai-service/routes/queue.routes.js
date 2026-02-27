const express = require("express");
const router = express.Router();

const { queuePrediction } = require("../controllers/queue.controller");

router.post("/", queuePrediction);

module.exports = router;