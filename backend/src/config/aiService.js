const axios = require("axios");

const aiService = axios.create({
  baseURL: "http://localhost:6000/ai",
  timeout: 60000,
});

module.exports = aiService;