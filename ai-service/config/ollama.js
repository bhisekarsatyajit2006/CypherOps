const axios = require("axios");

const ollamaClient = axios.create({
  baseURL: "http://localhost:11434/api",
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

module.exports = ollamaClient;