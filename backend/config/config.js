const PORT =
  process.env.PORT || 5000;

const AVIATION_WEATHER_BASE_URL =
  process.env.AVIATION_WEATHER_BASE_URL ||
  "https://aviationweather.gov/api/data";

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY || "";

const GEMINI_MODEL =
  process.env.GEMINI_MODEL ||
  "gemini-2.5-flash";

module.exports = {
  PORT,
  AVIATION_WEATHER_BASE_URL,
  GEMINI_API_KEY,
  GEMINI_MODEL,
};