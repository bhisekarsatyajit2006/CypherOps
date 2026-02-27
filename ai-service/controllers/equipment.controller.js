const ollamaClient = require("../config/ollama");

/**
 * Equipment Risk Prediction
 */
exports.equipmentRiskPrediction = async (req, res, next) => {
  try {
    const {
      usageHours,
      downtimeHours,
      equipmentType,
      ageYears,
    } = req.body;

    if (
      usageHours === undefined ||
      downtimeHours === undefined ||
      !equipmentType ||
      ageYears === undefined
    ) {
      return res.status(400).json({
        message:
          "usageHours, downtimeHours, equipmentType and ageYears required",
      });
    }

    const prompt = `
You are a hospital equipment risk prediction AI.

Respond ONLY with valid JSON. Do NOT add explanations.

{
  "riskScore": number (0-100),
  "riskLevel": "Low" | "Moderate" | "High",
  "failureProbability": number (0-1),
  "maintenanceRecommendation": "short recommendation",
  "confidence": number (0-1)
}

Equipment:
Type: ${equipmentType}
Usage Hours: ${usageHours}
Downtime Hours: ${downtimeHours}
Age (Years): ${ageYears}
`;

    const response = await ollamaClient.post("/generate", {
      model: "llama3",
      prompt,
      stream: false,
    });

    let result;

    try {
      const rawText = response.data.response;

      // 🔥 Extract first valid JSON block
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("No valid JSON found in AI response");
      }

      result = JSON.parse(jsonMatch[0]);
    } catch (err) {
      result = {
        riskScore: 50,
        riskLevel: "Moderate",
        failureProbability: 0.5,
        maintenanceRecommendation:
          "AI response formatting issue",
        confidence: 0.5,
      };
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};