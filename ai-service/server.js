const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "AI Prediction Microservice",
    status: "Running",
  });
});

// ✅ AI Routes
app.use("/ai/triage", require("./routes/triage.routes"));
app.use("/ai/queue-predict", require("./routes/queue.routes"));
app.use("/ai/discharge-predict", require("./routes/bed.routes"));
app.use("/ai/equipment-risk", require("./routes/equipment.routes"));

app.use((err, req, res, next) => {
  console.error("AI Service Error:", err);
  res.status(500).json({
    message: err.message || "Internal AI Service Error",
  });
});

const PORT = process.env.PORT || 6000;

app.listen(PORT, () => {
  console.log(`🚀 AI Microservice running on port ${PORT}`);
});