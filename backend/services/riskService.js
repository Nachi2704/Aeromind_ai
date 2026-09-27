const {
  fetchMetar,
  fetchTaf,
} = require("./aviationWeatherService");

const {
  calculateWeatherRisk,
} = require("../riskEngine");

async function calculateRouteRisk(
  departure,
  destination
) {
  const [
    departureMetarData,
    destinationMetarData,
    departureTafData,
    destinationTafData,
  ] = await Promise.all([
    fetchMetar(departure),
    fetchMetar(destination),
    fetchTaf(departure),
    fetchTaf(destination),
  ]);

  const departureMetar =
    departureMetarData?.[0] ||
    null;

  const destinationMetar =
    destinationMetarData?.[0] ||
    null;

  const departureTaf =
    departureTafData?.[0] ||
    null;

  const destinationTaf =
    destinationTafData?.[0] ||
    null;

  return calculateWeatherRisk({
    departureMetar,
    destinationMetar,
    departureTaf,
    destinationTaf,
  });
}

module.exports = {
  calculateRouteRisk,
};