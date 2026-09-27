function buildAIContext({
  departure,
  destination,

  // Current App.jsx names
  metar,
  destinationMetar,
  taf,
  destinationTaf,

  // Backward-compatible names
  departureMetar,
  departureTaf,

  risk,
  notams = [],
  destinationNotams = [],

  selectedFlight,
  briefing,
}) {
  if (!risk) {
    return null;
  }

  const currentDepartureMetar =
    metar || departureMetar || null;

  const currentDepartureTaf =
    taf || departureTaf || null;

  const allNotams = [
    ...(notams || []),
    ...(destinationNotams || []),
  ];

  const alternate =
    selectedFlight?.alternate || null;

  const context = {
    system: {
      name: "AeroMind AI",
      purpose:
        "Aviation Operational Decision Support System",
      mode: "SOFTWARE DECISION SUPPORT",
    },

    route: {
      departure,
      destination,
      alternate:
        alternate?.airport || null,
    },

    currentWeather: {
      departure:
        currentDepartureMetar
          ? {
              airport: departure,

              windDirection:
                currentDepartureMetar.wdir ??
                null,

              windSpeed:
                currentDepartureMetar.wspd ??
                null,

              visibility:
                currentDepartureMetar.visib ??
                null,

              weather:
                currentDepartureMetar.wxString ||
                null,

              clouds:
                currentDepartureMetar.clouds ||
                [],

              temperature:
                currentDepartureMetar.temp ??
                null,
            }
          : null,

      destination:
        destinationMetar
          ? {
              airport: destination,

              windDirection:
                destinationMetar.wdir ??
                null,

              windSpeed:
                destinationMetar.wspd ??
                null,

              visibility:
                destinationMetar.visib ??
                null,

              weather:
                destinationMetar.wxString ||
                null,

              clouds:
                destinationMetar.clouds ||
                [],

              temperature:
                destinationMetar.temp ??
                null,
            }
          : null,
    },

    forecast: {
      departure:
        currentDepartureTaf
          ? {
              airport: departure,

              validFrom:
                currentDepartureTaf.validTimeFrom ??
                null,

              validTo:
                currentDepartureTaf.validTimeTo ??
                null,

              forecastPeriods:
                currentDepartureTaf.fcsts ||
                [],
            }
          : null,

      destination:
        destinationTaf
          ? {
              airport: destination,

              validFrom:
                destinationTaf.validTimeFrom ??
                null,

              validTo:
                destinationTaf.validTimeTo ??
                null,

              forecastPeriods:
                destinationTaf.fcsts ||
                [],
            }
          : null,
    },

    operationalRisk: {
      score:
        risk.score ?? null,

      level:
        risk.level ?? null,

      assessment:
        risk.assessment ?? null,

      factors:
        risk.factors || [],
    },

    operationalNotices:
      allNotams.map((notam) => ({
        airport:
          notam.airport ||
          null,

        location:
          notam.location ||
          null,

        id:
          notam.id ||
          null,

        title:
          notam.title ||
          null,

        description:
          notam.description ||
          null,

        type:
          notam.type ||
          null,

        source:
          notam.source ||
          "DEMO DATA",
      })),

    alternateConsideration:
      alternate
        ? {
            airport:
              alternate.airport ||
              null,

            reason:
              alternate.reason ||
              null,

            source:
              "DEMO ROUTE DATA",
          }
        : null,

    decisionSupport:
      briefing
        ? {
            score:
              briefing.score ??
              null,

            level:
              briefing.level ??
              null,

            action:
              briefing.action ??
              null,
          }
        : null,

    instructions: [
      "Assess the selected route using the supplied aviation data.",
      "Identify the most important operational concerns.",
      "Compare departure and destination conditions.",
      "Consider current weather and forecast conditions together.",
      "Consider operational notices alongside weather concerns.",
      "Explain how the identified factors affect route complexity.",
      "Provide a concise software-generated decision-support summary.",
      "Do not issue flight clearance or dispatch authorization.",
    ],
  };

  return context;
}


/*
 * Named export
 *
 * App.jsx imports buildAIContext using:
 *
 * import { buildAIContext } from "./data/aiContext";
 */
export { buildAIContext };


/*
 * Default export
 *
 * Kept for compatibility with older components.
 */
export default buildAIContext;