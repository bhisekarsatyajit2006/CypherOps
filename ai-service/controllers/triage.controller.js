const ollamaClient = require("../config/ollama");

/**
 * Extract JSON safely from LLM response
 */
const extractJSON = (text) => {
  try {
    // Find first { and last }
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");

    if (first === -1 || last === -1) {
      throw new Error("No JSON found in response");
    }

    const jsonString = text.substring(first, last + 1);
    return JSON.parse(jsonString);
  } catch (err) {
    return null;
  }
};

const triagePrediction = async (req, res, next) => {
  try {
    const { symptoms, age } = req.body;

    if (!symptoms || age === undefined) {
      return res.status(400).json({
        message: "symptoms and age are required",
      });
    }

    const prompt = `
You are a hospital triage AI.

IMPORTANT:
- Respond ONLY with valid JSON.
- Do NOT include explanations.
- Do NOT include markdown.

Return strictly:

{
  "severityScore": number (1-10),
  "isEmergency": true/false,
  "bedRequired": true/false,
  "priorityScore": number (0-100),
  "confidence": number (0-1),
  "advice": "short advice"
}

Patient Data:
Symptoms: ${symptoms}
Age: ${age}
`;

    const response = await ollamaClient.post("/generate", {
      model: "llama3", // 🔥 change if your model name is different
      prompt,
      stream: false,
    });

    const rawOutput = response.data.response;

    // 🔥 Debug log (remove later if needed)
    console.log("AI Raw Output:", rawOutput);

    const parsed = extractJSON(rawOutput);

    if (!parsed) {
      return res.json({
        severityScore: 5,
        isEmergency: false,
        bedRequired: false,
        priorityScore: 40,
        confidence: 0.5,
        advice: rawOutput,
      });
    }

    res.json(parsed);
  } catch (error) {
    console.error("🔥 TRIAGE ERROR:", error.response?.data || error.message);
    next(error);
  }
};

module.exports = {
  triagePrediction,
};