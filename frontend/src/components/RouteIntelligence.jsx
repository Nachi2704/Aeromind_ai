import "./RouteIntelligence.css";

function RouteIntelligence({
  departure,
  destination,
  departureMetar,
  destinationMetar,
  departureTaf,
  destinationTaf,
  risk,
  alternate,
}) {
  // ========================================
  // HELPERS
  // ========================================

  const getVisibility = (metar) => {
    if (metar?.visib == null) {
      return null;
    }

    return Number(metar.visib);
  };

  const getVisibilityStatus = (visibility) => {
    if (visibility === null) {
      return "DATA UNAVAILABLE";
    }

    if (visibility < 1) {
      return "VERY LOW";
    }

    if (visibility < 3) {
      return "REDUCED";
    }

    if (visibility < 5) {
      return "MODERATE";
    }

    return "GOOD";
  };

  const getVisibilityTone = (visibility) => {
    if (visibility === null) {
      return "neutral";
    }

    if (visibility < 1) {
      return "critical";
    }

    if (visibility < 3) {
      return "warning";
    }

    if (visibility < 5) {
      return "moderate";
    }

    return "good";
  };

  const getForecastConcern = (taf) => {
    if (!taf?.fcsts?.length) {
      return false;
    }

    return taf.fcsts.some((forecast) => {
      const visibilityConcern =
        forecast.visib != null &&
        Number(forecast.visib) < 3;

      const weather =
        forecast.wxString || "";

      const weatherConcern =
        weather.includes("TS") ||
        weather.includes("FZ");

      return (
        visibilityConcern ||
        weatherConcern
      );
    });
  };

  const getForecastStatus = (
    taf,
    concern
  ) => {
    if (!taf) {
      return "DATA UNAVAILABLE";
    }

    return concern
      ? "CONCERN IDENTIFIED"
      : "NO MAJOR CONCERN";
  };

  const getForecastTone = (
    taf,
    concern
  ) => {
    if (!taf) {
      return "neutral";
    }

    return concern
      ? "warning"
      : "good";
  };

  const departureVisibility =
    getVisibility(departureMetar);

  const destinationVisibility =
    getVisibility(destinationMetar);

  const departureForecastConcern =
    getForecastConcern(departureTaf);

  const destinationForecastConcern =
    getForecastConcern(destinationTaf);

  // ========================================
  // MOST AFFECTED LOCATION
  // ========================================

  let mostAffected =
    "No clear difference";

  let mostAffectedReason =
    "Available route data does not indicate a clearly more affected end of the route.";

  if (
    departureVisibility !== null &&
    destinationVisibility !== null
  ) {
    if (
      departureVisibility <
      destinationVisibility
    ) {
      mostAffected = departure;

      mostAffectedReason =
        `${departure} currently has lower reported visibility than ${destination}.`;
    } else if (
      destinationVisibility <
      departureVisibility
    ) {
      mostAffected = destination;

      mostAffectedReason =
        `${destination} currently has lower reported visibility than ${departure}.`;
    } else {
      mostAffected =
        "Both airports";

      mostAffectedReason =
        "Current reported visibility is similar at both ends of the route.";
    }
  } else if (
    departureVisibility !== null
  ) {
    mostAffected = departure;

    mostAffectedReason =
      `Only ${departure} currently has usable METAR visibility data available for comparison.`;
  } else if (
    destinationVisibility !== null
  ) {
    mostAffected = destination;

    mostAffectedReason =
      `Only ${destination} currently has usable METAR visibility data available for comparison.`;
  }

  // ========================================
  // ROUTE COMPLEXITY
  // ========================================

  let routeComplexity = "LOW";

  if (
    risk?.level ===
    "PROCEED WITH CAUTION"
  ) {
    routeComplexity = "MODERATE";
  }

  if (
    risk?.level ===
    "HIGH RISK"
  ) {
    routeComplexity = "HIGH";
  }

  if (
    risk?.level ===
    "CRITICAL"
  ) {
    routeComplexity = "CRITICAL";
  }

  const complexityTone =
    routeComplexity === "CRITICAL"
      ? "critical"
      : routeComplexity === "HIGH"
      ? "high"
      : routeComplexity === "MODERATE"
      ? "warning"
      : "good";

  // ========================================
  // ROUTE SUMMARY
  // ========================================

  let routeSummary =
    "Available weather data does not indicate a major route imbalance.";

  if (
    departureVisibility !== null &&
    destinationVisibility !== null
  ) {
    if (
      departureVisibility < 3 &&
      destinationVisibility < 3
    ) {
      routeSummary =
        "Reduced visibility is present at both ends of the selected route and should be considered during operational review.";
    } else if (
      departureVisibility < 3
    ) {
      routeSummary =
        `The departure side of the route currently has the greater visibility concern at ${departure}.`;
    } else if (
      destinationVisibility < 3
    ) {
      routeSummary =
        `The destination side of the route currently has the greater visibility concern at ${destination}.`;
    } else {
      routeSummary =
        "Current reported visibility is above the software's reduced-visibility threshold at both airports.";
    }
  }

  const departureVisibilityTone =
    getVisibilityTone(
      departureVisibility
    );

  const destinationVisibilityTone =
    getVisibilityTone(
      destinationVisibility
    );

  const departureForecastStatus =
    getForecastStatus(
      departureTaf,
      departureForecastConcern
    );

  const destinationForecastStatus =
    getForecastStatus(
      destinationTaf,
      destinationForecastConcern
    );

  const departureForecastTone =
    getForecastTone(
      departureTaf,
      departureForecastConcern
    );

  const destinationForecastTone =
    getForecastTone(
      destinationTaf,
      destinationForecastConcern
    );

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="card route-intelligence">

      {/* HEADER */}

      <div className="route-intelligence-header">

        <div>
          <div className="route-intelligence-eyebrow">
            ROUTE INTELLIGENCE
          </div>

          <h2>
            Operational Route Assessment
          </h2>

          <p>
            Comparative analysis of current
            weather, forecast and route-level
            operational conditions.
          </p>
        </div>

        <span className="route-analysis-badge">
          ROUTE ANALYSIS
        </span>

      </div>

      {/* ROUTE STRIP */}

      <div className="route-strip">

        <div className="route-endpoint">
          <span>
            DEPARTURE
          </span>

          <strong>
            {departure}
          </strong>
        </div>

        <div className="route-line">

          <span className="route-line-dot departure-dot" />

          <div className="route-line-middle">
            <span />
            <strong>ROUTE</strong>
            <span />
          </div>

          <span className="route-line-arrow">
            →
          </span>

          <span className="route-line-dot destination-dot" />

        </div>

        <div className="route-endpoint destination-endpoint">
          <span>
            DESTINATION
          </span>

          <strong>
            {destination}
          </strong>
        </div>

      </div>

      {/* ROUTE ASSESSMENT */}

      <div className="route-assessment">

        <div className="assessment-icon">
          !
        </div>

        <div>
          <span className="assessment-label">
            ROUTE ASSESSMENT
          </span>

          <p>
            {routeSummary}
          </p>
        </div>

      </div>

      {/* CURRENT CONDITIONS */}

      <div className="route-block">

        <div className="route-block-header">

          <div>
            <span className="route-block-kicker">
              CURRENT CONDITIONS
            </span>

            <h3>
              Visibility Comparison
            </h3>
          </div>

          <span className="data-source-label">
            LIVE METAR
          </span>

        </div>

        <div className="visibility-panels">

          {/* DEPARTURE */}

          <div
            className={`visibility-panel ${departureVisibilityTone}`}
          >

            <div className="visibility-panel-top">
              <span>
                DEPARTURE
              </span>

              <span className="condition-badge">
                {getVisibilityStatus(
                  departureVisibility
                )}
              </span>
            </div>

            <strong className="visibility-airport">
              {departure}
            </strong>

            <div className="visibility-value">
              {departureVisibility !== null
                ? departureVisibility
                : "N/A"}

              {departureVisibility !== null && (
                <small>SM</small>
              )}
            </div>

            <div className="visibility-bar">
              <span
                style={{
                  width:
                    departureVisibility !== null
                      ? `${Math.min(
                          departureVisibility * 10,
                          100
                        )}%`
                      : "0%",
                }}
              />
            </div>

            <span className="visibility-caption">
              Reported visibility
            </span>

          </div>

          {/* ROUTE CENTER */}

          <div className="visibility-route-center">

            <div className="route-center-line" />

            <div className="route-center-icon">
              →
            </div>

            <span>
              SELECTED ROUTE
            </span>

            <div className="route-center-line" />

          </div>

          {/* DESTINATION */}

          <div
            className={`visibility-panel ${destinationVisibilityTone}`}
          >

            <div className="visibility-panel-top">
              <span>
                DESTINATION
              </span>

              <span className="condition-badge">
                {getVisibilityStatus(
                  destinationVisibility
                )}
              </span>
            </div>

            <strong className="visibility-airport">
              {destination}
            </strong>

            <div className="visibility-value">
              {destinationVisibility !== null
                ? destinationVisibility
                : "N/A"}

              {destinationVisibility !== null && (
                <small>SM</small>
              )}
            </div>

            <div className="visibility-bar">
              <span
                style={{
                  width:
                    destinationVisibility !== null
                      ? `${Math.min(
                          destinationVisibility * 10,
                          100
                        )}%`
                      : "0%",
                }}
              />
            </div>

            <span className="visibility-caption">
              Reported visibility
            </span>

          </div>

        </div>

      </div>

      {/* OPERATIONAL ANALYSIS */}

      <div className="route-block">

        <div className="route-block-header">

          <div>
            <span className="route-block-kicker">
              OPERATIONAL ANALYSIS
            </span>

            <h3>
              Route Factors
            </h3>
          </div>

          <span className="data-source-label">
            AEROMIND ENGINE
          </span>

        </div>

        <div className="operational-grid">

          <div className="operational-item">

            <span>
              Route Complexity
            </span>

            <strong
              className={`status-text ${complexityTone}`}
            >
              {routeComplexity}
            </strong>

          </div>

          <div className="operational-item">

            <span>
              Most Affected Location
            </span>

            <strong>
              {mostAffected}
            </strong>

          </div>

          <div className="operational-item">

            <span>
              Departure Forecast
            </span>

            <strong
              className={`status-text ${departureForecastTone}`}
            >
              {departureForecastStatus}
            </strong>

          </div>

          <div className="operational-item">

            <span>
              Destination Forecast
            </span>

            <strong
              className={`status-text ${destinationForecastTone}`}
            >
              {destinationForecastStatus}
            </strong>

          </div>

        </div>

      </div>

      {/* PRIMARY CONCERN */}

      <div className="primary-concern">

        <div className="primary-concern-icon">
          !
        </div>

        <div className="primary-concern-content">

          <div className="primary-concern-heading">
            <span>
              PRIMARY CONCERN
            </span>

            <strong>
              {mostAffected}
            </strong>
          </div>

          <p>
            {mostAffectedReason}
          </p>

        </div>

      </div>

      {/* ALTERNATE */}

      {alternate?.airport && (
        <div className="alternate-panel">

          <div className="alternate-icon">
            ALT
          </div>

          <div className="alternate-content">

            <div className="alternate-heading">

              <div>
                <span>
                  ALTERNATE CONSIDERATION
                </span>

                <h3>
                  {alternate.airport}
                </h3>
              </div>

              <span className="alternate-status">
                REVIEW
              </span>

            </div>

            <p>
              {alternate.airport} is listed as
              a demonstration alternate
              consideration for the selected
              route.
            </p>

            <div className="alternate-reason">
              <span>
                REASON
              </span>

              <strong>
                {alternate.reason}
              </strong>
            </div>

          </div>

        </div>
      )}

      {/* DISCLAIMER */}

      <div className="route-intelligence-disclaimer">

        <span>
          SOFTWARE-GENERATED ASSESSMENT
        </span>

        <p>
          Route Intelligence compares available
          aviation data and does not replace
          authoritative operational information,
          flight planning or qualified operational
          decision-making.
        </p>

      </div>

    </section>
  );
}

export default RouteIntelligence;