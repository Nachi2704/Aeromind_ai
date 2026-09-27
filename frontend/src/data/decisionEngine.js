function generateDecisionBriefing({
  departure,
  destination,
  risk,
  notams = [],
  departureMetar,
  destinationMetar,
  departureTaf,
  destinationTaf,
}) {
  if (!risk) {
    return null;
  }

  // ========================================
  // ARRAYS
  // ========================================

  const factors = [];
  const reasoning = [];
  const operationalNotices = [];

  // ========================================
  // RISK FACTORS
  // ========================================

  if (risk.factors?.length > 0) {
    risk.factors.forEach((factor) => {
      factors.push({
        points: factor.points,
        message: factor.message,
      });
    });
  }

  // ========================================
  // NOTAM INTELLIGENCE
  // ========================================

  notams.forEach((notam) => {
    operationalNotices.push({
      airport: notam.airport,
      location: notam.location,
      title: notam.title,
      type: notam.type,
    });
  });

  // ========================================
  // VISIBILITY ANALYSIS
  // ========================================

  const departureVisibility =
    departureMetar?.visib != null
      ? Number(departureMetar.visib)
      : null;

  const destinationVisibility =
    destinationMetar?.visib != null
      ? Number(destinationMetar.visib)
      : null;

  if (
    departureVisibility !== null &&
    destinationVisibility !== null &&
    departureVisibility < 3 &&
    destinationVisibility < 3
  ) {
    reasoning.push(
      "Reduced visibility is currently reported at both the departure and destination airports."
    );
  } else if (
    departureVisibility !== null &&
    departureVisibility < 3
  ) {
    reasoning.push(
      `Departure visibility is reduced at ${departure}.`
    );
  }

  if (
    destinationVisibility !== null &&
    destinationVisibility < 3
  ) {
    reasoning.push(
      `Destination visibility is reduced at ${destination}.`
    );
  }

  // ========================================
  // TAF FORECAST ANALYSIS
  // ========================================

  const tafHasReducedVisibility = (tafData) => {
    if (!tafData?.fcsts?.length) {
      return false;
    }

    return tafData.fcsts.some(
      (forecast) =>
        forecast.visib != null &&
        Number(forecast.visib) < 3
    );
  };

  const tafHasSignificantWeather = (tafData) => {
    if (!tafData?.fcsts?.length) {
      return false;
    }

    return tafData.fcsts.some((forecast) => {
      const weather =
        forecast.wxString || "";

      return (
        weather.includes("TS") ||
        weather.includes("FZ")
      );
    });
  };

  const departureForecastConcern =
    tafHasReducedVisibility(departureTaf);

  const destinationForecastConcern =
    tafHasReducedVisibility(
      destinationTaf
    );

  if (
    departureForecastConcern &&
    destinationForecastConcern
  ) {
    reasoning.push(
      "TAF forecasts indicate reduced visibility concerns at both airports, suggesting that the current weather concern may persist."
    );
  } else if (departureForecastConcern) {
    reasoning.push(
      `The ${departure} TAF indicates a forecast visibility concern that should be monitored before departure.`
    );
  } else if (destinationForecastConcern) {
    reasoning.push(
      `The ${destination} TAF indicates a forecast visibility concern that should be monitored before arrival.`
    );
  }

  // ========================================
  // SIGNIFICANT WEATHER ANALYSIS
  // ========================================

  const departureCurrentWeather =
    departureMetar?.wxString || "";

  const destinationCurrentWeather =
    destinationMetar?.wxString || "";

  const currentSignificantWeather =
    departureCurrentWeather.includes("TS") ||
    departureCurrentWeather.includes("FZ") ||
    destinationCurrentWeather.includes("TS") ||
    destinationCurrentWeather.includes("FZ");

  const forecastSignificantWeather =
    tafHasSignificantWeather(departureTaf) ||
    tafHasSignificantWeather(destinationTaf);

  if (
    currentSignificantWeather ||
    forecastSignificantWeather
  ) {
    reasoning.push(
      "Significant weather indicators are present in the available current or forecast data and require additional review."
    );
  }

  // ========================================
  // WIND ANALYSIS
  // ========================================

  const departureWind =
    departureMetar?.wspd != null
      ? Number(departureMetar.wspd)
      : null;

  const destinationWind =
    destinationMetar?.wspd != null
      ? Number(destinationMetar.wspd)
      : null;

  if (
    departureWind !== null &&
    destinationWind !== null &&
    departureWind > 25 &&
    destinationWind > 25
  ) {
    reasoning.push(
      "Strong winds are currently reported at both airports."
    );
  } else if (
    departureWind !== null &&
    departureWind > 25
  ) {
    reasoning.push(
      `Strong winds are currently reported at ${departure}.`
    );
  } else if (
    destinationWind !== null &&
    destinationWind > 25
  ) {
    reasoning.push(
      `Strong winds are currently reported at ${destination}.`
    );
  }

  // ========================================
  // WEATHER + NOTAM COMBINATION
  // ========================================

  if (
    risk.score >= 50 &&
    operationalNotices.length > 0
  ) {
    reasoning.push(
      "Weather-related concerns are combined with operational notices, increasing the need for a detailed pre-flight review."
    );
  } else if (
    operationalNotices.length > 0
  ) {
    reasoning.push(
      "Operational notices are present and should be reviewed alongside the weather assessment."
    );
  }

  // ========================================
  // ROUTE COMPLEXITY
  // ========================================

  if (
    departureVisibility !== null &&
    destinationVisibility !== null &&
    departureVisibility < 3 &&
    destinationVisibility < 3 &&
    operationalNotices.length > 0
  ) {
    reasoning.push(
      "The combination of reduced visibility at both airports and active operational notices creates additional operational complexity for the selected route."
    );
  }

  // ========================================
  // FALLBACK REASONING
  // ========================================

  if (reasoning.length === 0) {
    reasoning.push(
      "No major combined weather pattern was identified by the current software assessment."
    );
  }

  // ========================================
  // WEATHER SUMMARY
  // ========================================

  let weather = "";

  if (
    departureMetar &&
    destinationMetar
  ) {
    weather =
      `Live METAR data is available for both ${departure} and ${destination}. ` +
      "The current software assessment has evaluated the available visibility, wind and weather information.";
  } else if (
    departureMetar ||
    destinationMetar
  ) {
    weather =
      "Live METAR data is available for part of the selected route. " +
      "The available weather information should be reviewed before departure.";
  } else {
    weather =
      "Live METAR data is currently unavailable for the selected route.";
  }

  if (
    departureTaf ||
    destinationTaf
  ) {
    weather +=
      " TAF forecast data has also been incorporated into the risk assessment.";
  }

  // ========================================
  // OPERATIONAL RECOMMENDATION
  // ========================================

  let action = "";
  let recommendation = "";

  if (risk.level === "LOW RISK") {
    action = "NORMAL MONITORING";

    recommendation =
      "Current conditions appear generally favorable based on the available aviation data. Continue normal pre-flight monitoring and reassess conditions before departure.";
  } else if (
    risk.level === "PROCEED WITH CAUTION"
  ) {
    action =
      "REVIEW BEFORE DEPARTURE";

    recommendation =
      "Some operational concerns have been identified. Review the weather, forecast and operational factors and confirm that conditions remain acceptable before departure.";
  } else if (risk.level === "HIGH RISK") {
    action =
      "REASSESS BEFORE DEPARTURE";

    recommendation =
      "Multiple weather-related operational concerns have been identified. Conduct a detailed review of current and forecast conditions and applicable operational notices before departure.";
  } else if (risk.level === "CRITICAL") {
    action =
      "SIGNIFICANT REASSESSMENT REQUIRED";

    recommendation =
      "Significant weather-related operational concerns have been identified. Carefully reassess current weather, forecasts, NOTAMs and other authoritative operational information before making any flight decision.";
  }

  // ========================================
  // DATA SOURCES
  // ========================================

  const dataSources = [];

  if (departureMetar) {
    dataSources.push(
      `${departure} METAR`
    );
  }

  if (destinationMetar) {
    dataSources.push(
      `${destination} METAR`
    );
  }

  if (departureTaf) {
    dataSources.push(
      `${departure} TAF`
    );
  }

  if (destinationTaf) {
    dataSources.push(
      `${destination} TAF`
    );
  }

  if (notams.length > 0) {
    dataSources.push(
      "Route NOTAM data"
    );
  }

  // ========================================
  // RETURN BRIEFING
  // ========================================

  return {
    departure,
    destination,

    score: risk.score,
    level: risk.level,

    action,

    weather,

    factors,

    reasoning,

    operationalNotices,

    recommendation,

    dataSources,

    generatedAt:
      new Date().toISOString(),
  };
}

export { generateDecisionBriefing };
export default generateDecisionBriefing;