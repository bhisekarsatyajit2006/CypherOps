const axios = require("axios");

const ML_BASE_URL = "http://localhost:5000";

/**
 * Predict Waiting Time
 */
exports.predictWaitingTime = async (data) => {
  try {
    const response = await axios.post(
      `${ML_BASE_URL}/predict/waiting-time`,
      data
    );

    return response.data?.data || null;
  } catch (error) {
    console.log("ML Waiting Prediction Failed");
    return null;
  }
};

/**
 * Predict Discharge Probability
 */
exports.predictDischarge = async (data) => {
  try {
    const response = await axios.post(
      `${ML_BASE_URL}/predict/discharge`,
      data
    );

    return response.data?.data || null;
  } catch (error) {
    console.log("ML Discharge Prediction Failed");
    return null;
  }
};

/**
 * Allocate Beds by AI Priority
 */
exports.allocateBeds = async (data) => {
  try {
    const response = await axios.post(
      `${ML_BASE_URL}/allocate/beds`,
      data
    );

    return response.data?.data || null;
  } catch (error) {
    console.log("ML Bed Allocation Failed");
    return null;
  }
};