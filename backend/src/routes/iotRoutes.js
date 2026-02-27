const express = require("express");
const router = express.Router();
const { getBedStatus } = require("../controllers/iotController");

router.get("/bed-status", getBedStatus);

module.exports = router;