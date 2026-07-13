const { OPENAI_API_KEY } = require("../config");

// Set Up OpenAI

const axios = require("axios");
const OPENAI_ENDPOINT =
  "https://api.openai.com/v1/engines/gpt-4.0-turbo/completions";
const OPENAI_KEY = OPENAI_API_KEY;

module.exports = { OPENAI_ENDPOINT, OPENAI_KEY };
