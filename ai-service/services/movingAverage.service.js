/**
 * Weighted Moving Average
 * Most recent consultation gets highest weight
 */
exports.calculateAdaptiveAverage = (completedTimes) => {
  if (!completedTimes || completedTimes.length === 0) {
    return 15; // safe fallback
  }

  const lastFive = completedTimes.slice(0, 5);

  let totalWeight = 0;
  let weightedSum = 0;

  lastFive.forEach((time, index) => {
    const weight = 5 - index; // 5,4,3,2,1
    totalWeight += weight;
    weightedSum += Number(time) * weight;
  });

  return Math.round(weightedSum / totalWeight);
};

/**
 * Detect doctor speed trend
 */
exports.detectTrend = (completedTimes) => {
  if (completedTimes.length < 2) return "stable";

  const latest = completedTimes[0];
  const previous = completedTimes[1];

  if (latest < previous) return "faster";
  if (latest > previous) return "slower";
  return "stable";
};