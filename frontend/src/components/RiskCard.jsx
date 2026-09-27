function getRiskClass(level) {
  if (!level) {
    return "unknown";
  }

  if (level === "LOW RISK") {
    return "low";
  }

  if (level === "PROCEED WITH CAUTION") {
    return "caution";
  }

  if (level === "HIGH RISK") {
    return "high";
  }

  if (level === "CRITICAL") {
    return "critical";
  }

  return "unknown";
}


function getRiskDescription(level) {
  switch (level) {
    case "LOW RISK":
      return "Current conditions appear generally favorable based on the available aviation data.";

    case "PROCEED WITH CAUTION":
      return "Some operational concerns have been identified and should be reviewed before departure.";

    case "HIGH RISK":
      return "Multiple operational concerns have been identified. A detailed pre-flight reassessment is recommended.";

    case "CRITICAL":
      return "Significant operational concerns have been identified. Carefully reassess available aviation information before making a flight decision.";

    default:
      return "Risk assessment is based on the available aviation data.";
  }
}


function RiskCard({ risk }) {
  if (!risk) {
    return (
      <section className="card risk-card">

        <div className="card-header">
          <div>
            <h2>
              Operational Risk
            </h2>

            <p className="selector-subtitle">
              Weather-based operational assessment
            </p>
          </div>

          <span>
            DECISION SUPPORT
          </span>
        </div>


        <div className="loading-state">

          <div className="loading-dot"></div>

          <p>
            Calculating operational risk...
          </p>

        </div>

      </section>
    );
  }


  const riskClass =
    getRiskClass(risk.level);


  return (
    <section
      className={`card risk-card risk-${riskClass}`}
    >

      {/* ========================================
          HEADER
          ======================================== */}

      <div className="card-header">

        <div>
          <h2>
            Operational Risk
          </h2>

          <p className="selector-subtitle">
            Weather-based operational assessment
          </p>
        </div>

        <span>
          DECISION SUPPORT
        </span>

      </div>


      {/* ========================================
          SCORE + ASSESSMENT
          ======================================== */}

      <div className="risk-main">

        <div className="risk-score-wrapper">

          <div className="risk-score-circle">

            <strong>
              {risk.score}
            </strong>

            <span>
              / 100
            </span>

          </div>

          <span className="risk-score-label">
            RISK SCORE
          </span>

        </div>


        <div className="risk-summary">

          <p>
            Current Assessment
          </p>

          <strong>
            {risk.level}
          </strong>

          <span>
            {getRiskDescription(
              risk.level
            )}
          </span>

        </div>

      </div>


      {/* ========================================
          RISK SCALE
          ======================================== */}

      <div className="risk-scale">

        <div className="risk-scale-track">

          <div
            className="risk-scale-progress"
            style={{
              width: `${Math.min(
                Math.max(
                  Number(risk.score) || 0,
                  0
                ),
                100
              )}%`,
            }}
          />

        </div>


        <div className="risk-scale-labels">

          <span>
            LOW
          </span>

          <span>
            CAUTION
          </span>

          <span>
            HIGH
          </span>

          <span>
            CRITICAL
          </span>

        </div>

      </div>


      {/* ========================================
          RISK FACTORS
          ======================================== */}

      <div className="risk-factors">

        <div className="risk-factors-header">

          <h3>
            Risk Factors
          </h3>

          <span>
            {risk.factors?.length || 0}{" "}
            factor
            {risk.factors?.length === 1
              ? ""
              : "s"}
          </span>

        </div>


        {risk.factors?.length > 0 ? (

          <div className="risk-factor-list">

            {risk.factors.map(
              (factor, index) => (

                <div
                  className="risk-factor"
                  key={index}
                >

                  <div className="risk-factor-points">
                    +{factor.points}
                  </div>

                  <div className="risk-factor-content">

                    <span>
                      {factor.message}
                    </span>

                  </div>

                </div>

              )
            )}

          </div>

        ) : (

          <div className="risk-no-factors">

            <strong>
              No significant risk factors identified
            </strong>

            <span>
              The current software assessment did not
              identify significant contributors.
            </span>

          </div>

        )}

      </div>


      {/* ========================================
          ENGINE INFORMATION
          ======================================== */}

      <div className="risk-engine-info">

        <div>
          <span>
            Assessment Engine
          </span>

          <strong>
            {risk.engine ||
              "AeroMind Weather Risk Engine"}
          </strong>
        </div>


        {risk.version && (
          <div>
            <span>
              Version
            </span>

            <strong>
              {risk.version}
            </strong>
          </div>
        )}

      </div>


      {/* ========================================
          DISCLAIMER
          ======================================== */}

      <div className="briefing-disclaimer">

        AeroMind provides software-generated
        decision support based on available
        aviation data. It is not an authoritative
        flight clearance or operational decision.

      </div>

    </section>
  );
}


export default RiskCard;