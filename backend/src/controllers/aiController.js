const aiService = require("../config/aiService");

/**
 * Chatbot
 */
exports.chatBot = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message required" });
    }

    const response = await aiService.post("/triage", {
      symptoms: message,
      age: 30,
    });

    res.json({
      reply: response.data.advice,
      data: response.data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Symptom Check
 */
exports.symptomCheck = async (req, res, next) => {
  try {
    const { message, age } = req.body;

    if (!message || age === undefined) {
      return res.status(400).json({
        message: "message and age required",
      });
    }

    const response = await aiService.post("/triage", {
      symptoms: message,
      age,
    });

    res.json(response.data);
  } catch (error) {
    next(error);
  }
};

/**
 * Discharge Prediction
 */
exports.dischargePrediction = async (req, res, next) => {
  try {
    const response = await aiService.post(
      "/discharge-predict",
      req.body
    );

    res.json(response.data);
  } catch (error) {
    next(error);
  }
};

/**
 * Equipment Risk
 */
exports.equipmentRisk = async (req, res, next) => {
  try {
    const response = await aiService.post(
      "/equipment-risk",
      req.body
    );

    res.json(response.data);
  } catch (error) {
    next(error);
  }
};