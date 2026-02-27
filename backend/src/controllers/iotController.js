const axios = require("axios");

exports.getBedStatus = async (req, res, next) => {
  try {
    const token = process.env.BLYNK_TOKEN;

    // Example: reading Virtual Pin V0
    const response = await axios.get(
      `https://blynk.cloud/external/api/get?token=${token}&V0`
    );

    const value = response.data;

    res.json({
      rawValue: value,
      status: value == 1 ? "occupied" : "available",
    });
  } catch (error) {
    next(error);
  }
};