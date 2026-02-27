const ollamaClient = require("../config/ollama");

/**
 * Discharge Prediction using llama3
 * Production-safe JSON extraction
 */
exports.dischargePrediction = async (req, res, next) => {
  try {
    const { severity, age, disease, daysAdmitted } = req.body;

    if (
      severity === undefined ||
      age === undefined ||
      !disease ||
      daysAdmitted === undefined
    ) {
      return res.status(400).json({
        message:
          "severity, age, disease and daysAdmitted required",
      });
    }

    const prompt = `
You are a hospital discharge prediction AI.

IMPORTANT:
- Respond ONLY with valid JSON.
- Do NOT add explanation text.
- Do NOT add markdown.
- Output must start with { and end with }.

Required JSON format:

{
  "dischargeProbability": number (0-100),
  "estimatedReleaseHours": number,
  "confidence": number (0-1),
  "recommendation": "short medical recommendation"
}

Patient Information:
Severity Score: ${severity}
Age: ${age}
Disease: ${disease}
Days Admitted: ${daysAdmitted}
`;

    const response = await ollamaClient.post("/generate", {
      model: "llama3",
      prompt,
      stream: false,
    });

    const rawText = response.data.response;

    let result;

    try {
      // Extract first JSON object from response
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("No JSON found in AI response");
      }

      result = JSON.parse(jsonMatch[0]);

      // Basic validation
      result.dischargeProbability =
        Number(result.dischargeProbability) || 50;

      result.estimatedReleaseHours =
        Number(result.estimatedReleaseHours) || 12;

      result.confidence =
        Number(result.confidence) || 0.5;

      result.recommendation =
        result.recommendation || "No recommendation available";

    } catch (parseError) {
      // Fallback if parsing fails
      result = {
        dischargeProbability: 50,
        estimatedReleaseHours: 12,
        confidence: 0.5,
        recommendation: rawText,
      };
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};