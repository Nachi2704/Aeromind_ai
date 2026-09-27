function generateAIBriefing(aiContext) {
  if (!aiContext) {
    return null;
  }

  const {
    route,
    currentWeather,
    forecast,
    operationalRisk,
    operationalNotices,
    alternateConsideration,
  } = aiContext;

  const departure = route.departure;
  const destination = route.destination;

  // ========================================
  // PRIMARY CONCERNS
  // ========================================

  const primaryConcerns = [];

  const departureVisibility =
    currentWeather?.departure?.visibility != null
      ? Number(
          currentWeather.departure.visibility
        )
      : null;

  const destinationVisibility =
    currentWeather?.destination?.visibility != null
      ? Number(
          currentWeather.destination.visibility
        )
      : null;

  if (
    departureVisibility !== null &&
    departureVisibility < 3
  ) {
    primaryConcerns.push(
      `${departure} is currently reporting reduced visibility (${departureVisibility} SM).`
    );
  }

  if (
    destinationVisibility !== null &&
    destinationVisibility < 3
  ) {
    primaryConcerns.push(
      `${destination} is currently reporting reduced visibility (${destinationVisibility} SM).`
    );
  }

  // ========================================
  // WIND CONCERNS
  // ========================================

  const departureWind =
    currentWeather?.departure?.windSpeed != null
      ? Number(
          currentWeather.departure.windSpeed
        )
      : null;

  const destinationWind =
    currentWeather?.destination?.windSpeed != null
      ? Number(
          currentWeather.destination.windSpeed
        )
      : null;

  if (
    departureWind !== null &&
    departureWind > 25
  ) {
    primaryConcerns.push(
      `${departure} is reporting strong winds of ${departureWind} kt.`
    );
  }

  if (
    destinationWind !== null &&
    destinationWind > 25
  ) {
    primaryConcerns.push(
      `${destination} is reporting strong winds of ${destinationWind} kt.`
    );
  }

  // ========================================
  // FORECAST CONCERNS
  // ========================================

  const forecastConcerns = [];

  const checkForecast = (
    taf,
    airport
  ) => {
    if (!taf?.forecastPeriods?.length) {
      return;
    }

    taf.forecastPeriods.forEach(
      (period) => {
        if (
          period.visib != null &&
          Number(period.visib) < 3
        ) {
          forecastConcerns.push(
            `${airport} TAF indicates forecast visibility below 3 SM.`
          );
        }

        if (period.wxString) {
          const weather =
            period.wxString;

          if (
            weather.includes("TS") ||
            weather.includes("FZ")
          ) {
            forecastConcerns.push(
              `${airport} TAF indicates significant weather: ${weather}.`
            );
          }
        }
      }
    );
  };

  checkForecast(
    forecast?.departure,
    departure
  );

  checkForecast(
    forecast?.destination,
    destination
  );

  // Remove duplicate forecast messages
  const uniqueForecastConcerns = [
    ...new Set(forecastConcerns),
  ];

  // ========================================
  // OPERATIONAL IMPACT
  // ========================================

  const operationalImpact = [];

  if (
    operationalNotices?.length > 0
  ) {
    operationalImpact.push(
      `${operationalNotices.length} operational notice(s) are associated with the selected route.`
    );
  }

  if (
    operationalRisk.score >= 50 &&
    operationalNotices?.length > 0
  ) {
    operationalImpact.push(
      "Weather-related concerns combined with operational notices increase route complexity."
    );
  }

  if (
    departureVisibility !== null &&
    destinationVisibility !== null &&
    departureVisibility < 3 &&
    destinationVisibility < 3
  ) {
    operationalImpact.push(
      "Reduced visibility is affecting both ends of the selected route."
    );
  }

  // ========================================
  // SITUATION SUMMARY
  // ========================================

  let situation = "";

  if (
    operationalRisk.level === "CRITICAL"
  ) {
    situation =
      `The ${departure} to ${destination} route currently presents significant weather-related operational concerns based on the available aviation data.`;
  } else if (
    operationalRisk.level === "HIGH RISK"
  ) {
    situation =
      `The ${departure} to ${destination} route currently presents multiple weather-related operational concerns based on the available aviation data.`;
  } else if (
    operationalRisk.level ===
    "PROCEED WITH CAUTION"
  ) {
    situation =
      `The ${departure} to ${destination} route currently presents some operational concerns that require continued monitoring.`;
  } else {
    situation =
      `The ${departure} to ${destination} route currently presents a generally favorable software risk profile.`;
  }

  // ========================================
  // PRIORITY
  // ========================================

  let priority = "NORMAL";

  if (
    operationalRisk.level ===
    "PROCEED WITH CAUTION"
  ) {
    priority = "MODERATE";
  }

  if (
    operationalRisk.level === "HIGH RISK"
  ) {
    priority = "HIGH";
  }

  if (
    operationalRisk.level === "CRITICAL"
  ) {
    priority = "CRITICAL";
  }

  // ========================================
  // RECOMMENDED ACTION
  // ========================================

  let recommendedAction =
    "Continue normal pre-flight monitoring.";

  if (
    operationalRisk.level ===
    "PROCEED WITH CAUTION"
  ) {
    recommendedAction =
      "Review current weather, forecast conditions and operational notices before departure.";
  }

  if (
    operationalRisk.level === "HIGH RISK"
  ) {
    recommendedAction =
      "REASSESS BEFORE DEPARTURE. Review current and forecast weather conditions, operational notices and alternate planning information.";
  }

  if (
    operationalRisk.level === "CRITICAL"
  ) {
    recommendedAction =
      "SIGNIFICANT REASSESSMENT REQUIRED. Carefully review current weather, forecasts, NOTAMs and other authoritative operational information before making any flight decision.";
  }

  // ========================================
  // ALTERNATE
  // ========================================

  let alternateText =
    "No alternate airport information is available.";

  if (alternateConsideration?.airport) {
    alternateText =
      `${alternateConsideration.airport} is listed as a demonstration alternate consideration (${alternateConsideration.reason}).`;
  }

  // ========================================
  // DATA CONFIDENCE
  // ========================================

  const sourceCount =
    operationalRisk
      ? (currentWeather?.departure ? 1 : 0) +
        (currentWeather?.destination ? 1 : 0) +
        (forecast?.departure ? 1 : 0) +
        (forecast?.destination ? 1 : 0) +
        (operationalNotices?.length > 0 ? 1 : 0)
      : 0;

  let dataConfidence =
    "LIMITED DATA";

  if (sourceCount >= 4) {
    dataConfidence =
      "GOOD DATA COVERAGE";
  } else if (sourceCount >= 2) {
    dataConfidence =
      "PARTIAL DATA COVERAGE";
  }

  // ========================================
  // RETURN AI BRIEFING
  // ========================================

  return {
    route: `${departure} → ${destination}`,

    score: operationalRisk.score,

    level: operationalRisk.level,

    priority,

    situation,

    primaryConcerns,

    forecastConcerns:
      uniqueForecastConcerns,

    operationalImpact,

    recommendedAction,

    alternateText,

    dataConfidence,

    generatedAt:
      new Date().toISOString(),
  };
}

export { generateAIBriefing };
export default generateAIBriefing;