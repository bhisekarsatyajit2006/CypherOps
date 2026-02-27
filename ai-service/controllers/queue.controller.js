const {
  calculateAdaptiveAverage,
  detectTrend,
} = require("../services/movingAverage.service");

/**
 * Queue Prediction Endpoint
 */
exports.queuePrediction = async (req, res, next) => {
  try {
    const { completedTimes, waitingCount } = req.body;

    if (!Array.isArray(completedTimes) || waitingCount === undefined) {
      return res.status(400).json({
        message: "completedTimes array and waitingCount required",
      });
    }

    const adaptiveAverage =
      calculateAdaptiveAverage(completedTimes);

    const estimatedWaitTime =
      adaptiveAverage * waitingCount;

    const doctorTrend =
      detectTrend(completedTimes);

    res.json({
      adaptiveAverage,
      estimatedWaitTime,
      doctorTrend,
    });
  } catch (error) {
    next(error);
  }
};