
const {
  fetchMetar,
  fetchTaf,
} = require("./aviationWeatherService");

const {
  calculateWeatherRisk,
} = require("../riskEngine");


function normalizeData(data) {
  if (Array.isArray(data)) {
    return data[0] || null;
  }

  return data || null;
}


async function safeFetch(fetchFunction, icao) {
  try {
    const result = await fetchFunction(icao);

    return {
      data: normalizeData(result),
      error: null,
    };
  } catch (error) {
    console.error(
      `Aviation data error for ${icao}:`,
      error.message
    );

    return {
      data: null,
      error: error.message,
    };
  }
}


async function calculateRouteRisk(
  departure,
  destination
) {
  departure = String(departure).trim().toUpperCase();
  destination = String(destination).trim().toUpperCase();

  if (!departure || !destination || departure === destination) {
    throw new Error("Invalid departure or destination airport.");
  }

  const [
    departureMetarResult,
    destinationMetarResult,
    departureTafResult,
    destinationTafResult,
  ] = await Promise.all([
    safeFetch(fetchMetar, departure),
    safeFetch(fetchMetar, destination),
    safeFetch(fetchTaf, departure),
    safeFetch(fetchTaf, destination),
  ]);

  const departureMetar = departureMetarResult.data;
  const destinationMetar = destinationMetarResult.data;

  const departureTaf = departureTafResult.data;
  const destinationTaf = destinationTafResult.data;

  const dataAvailability = {
    departureMetar: Boolean(departureMetar),
    destinationMetar: Boolean(destinationMetar),
    departureTaf: Boolean(departureTaf),
    destinationTaf: Boolean(destinationTaf),
  };

  const departureAvailable =
    Boolean(departureMetar || departureTaf);

  const destinationAvailable =
    Boolean(destinationMetar || destinationTaf);

  const missingSources = [];

  if (!departureMetar) missingSources.push(`${departure} METAR`);
  if (!destinationMetar) missingSources.push(`${destination} METAR`);
  if (!departureTaf) missingSources.push(`${departure} TAF`);
  if (!destinationTaf) missingSources.push(`${destination} TAF`);

  // Do not generate a misleading LOW RISK score
  // when an entire airport has no available weather data.

  if (!departureAvailable || !destinationAvailable) {
    return {
      status: "INSUFFICIENT_DATA",
      score: null,
      level: "DATA UNAVAILABLE",
      assessment:
        "Insufficient weather information is available for both airports. A reliable route weather risk assessment cannot be generated.",
      factors: [],
      categories: [],
      factorCount: 0,
      dataAvailability,
      missingSources,
      engine: "AeroMind Weather Risk Engine",
      version: "2.2",
    };
  }

  const risk = calculateWeatherRisk({
    departureMetar,
    destinationMetar,
    departureTaf,
    destinationTaf,
  });

  return {
    ...risk,
    status: "READY",
    dataAvailability,
    missingSources,
    departure,
    destination,
  };
}


module.exports = {
  calculateRouteRisk,
};
