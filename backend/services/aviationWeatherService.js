const {
  AVIATION_WEATHER_BASE_URL,
} = require("../config/config");

async function fetchMetar(icao) {
  const response = await fetch(
    `${AVIATION_WEATHER_BASE_URL}/metar?ids=${icao}&format=json`
  );

  if (response.status === 204) {
    return [];
  }

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `METAR request failed with status ${response.status}: ${errorText}`
    );
  }

  const text =
    await response.text();

  if (!text.trim()) {
    return [];
  }

  return JSON.parse(text);
}

async function fetchTaf(icao) {
  const response = await fetch(
    `${AVIATION_WEATHER_BASE_URL}/taf?ids=${icao}&format=json`
  );

  if (response.status === 204) {
    return [];
  }

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `TAF request failed with status ${response.status}: ${errorText}`
    );
  }

  const text =
    await response.text();

  if (!text.trim()) {
    return [];
  }

  return JSON.parse(text);
}

module.exports = {
  fetchMetar,
  fetchTaf,
};