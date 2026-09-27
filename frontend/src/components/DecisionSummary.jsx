function DecisionSummary({ briefing }) {
  if (!briefing) {
    return (
      <div className="card decision-summary">
        <div className="card-header">
          <h2>AeroMind Decision Support</h2>
          <span>READY</span>
        </div>

        <p className="description">
          Generate a pre-flight briefing to
          convert current aviation data into
          operational decision support.
        </p>
      </div>
    );
  }

  return (
    <div className="card decision-summary">

      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <div className="card-header">
        <h2>AeroMind Decision Support</h2>

        <span>
          SOFTWARE ASSESSMENT
        </span>
      </div>

      {/* ================================= */}
      {/* OVERALL STATUS */}
      {/* ================================= */}

      <div className="briefing-status">

        <div>
          <p className="muted">
            Overall Assessment
          </p>

          <strong className="briefing-level">
            {briefing.level}
          </strong>

          <p className="briefing-route">
            {briefing.departure}
            {" → "}
            {briefing.destination}
          </p>
        </div>

        <div className="briefing-score">
          <strong>
            {briefing.score}
          </strong>

          <span>/ 100</span>
        </div>

      </div>

      {/* ================================= */}
      {/* RECOMMENDED ACTION */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          Recommended Action
        </h3>

        <p className="recommendation">
          {briefing.action}
        </p>

        <p>
          {briefing.recommendation}
        </p>

      </div>

      {/* ================================= */}
      {/* OPERATIONAL REASONING */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          AeroMind Operational Reasoning
        </h3>

        <ul className="briefing-factors">

          {briefing.reasoning?.map(
            (item, index) => (
              <li key={index}>
                {item}
              </li>
            )
          )}

        </ul>

      </div>

      {/* ================================= */}
      {/* WEATHER ASSESSMENT */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          Weather Assessment
        </h3>

        <p>
          {briefing.weather}
        </p>

      </div>

      {/* ================================= */}
      {/* KEY RISK FACTORS */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          Key Risk Factors
        </h3>

        {briefing.factors?.length > 0 ? (
          <ul className="briefing-factors">

            {briefing.factors.map(
              (factor, index) => (
                <li key={index}>

                  <strong>
                    +{factor.points}
                  </strong>

                  {" "}

                  {factor.message}

                </li>
              )
            )}

          </ul>
        ) : (
          <p>
            No additional risk factors
            were identified.
          </p>
        )}

      </div>

      {/* ================================= */}
      {/* OPERATIONAL NOTICES */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          Operational Notices
        </h3>

        {briefing.operationalNotices?.length >
        0 ? (
          <div className="operational-notices">

            {briefing.operationalNotices.map(
              (notam, index) => (
                <div
                  className="operational-notice"
                  key={index}
                >

                  <strong>
                    {notam.airport}
                  </strong>

                  <span>
                    {notam.location}
                  </span>

                  <p>
                    {notam.title}
                  </p>

                </div>
              )
            )}

          </div>
        ) : (
          <p>
            No operational notices available.
          </p>
        )}

      </div>

      {/* ================================= */}
      {/* DATA SOURCES */}
      {/* ================================= */}

      <div className="briefing-section">

        <h3>
          Data Used
        </h3>

        {briefing.dataSources?.length > 0 ? (
          <div className="data-source-list">

            {briefing.dataSources.map(
              (source, index) => (
                <span
                  className="data-source"
                  key={index}
                >
                  {source}
                </span>
              )
            )}

          </div>
        ) : (
          <p>
            No live aviation data sources
            available.
          </p>
        )}

      </div>

      {/* ================================= */}
      {/* DISCLAIMER */}
      {/* ================================= */}

      <div className="briefing-disclaimer">

        AeroMind provides software-generated
        decision support based on available
        aviation data. It is not an authoritative
        flight clearance, dispatch release, or
        substitute for qualified operational
        decision-making.

      </div>

    </div>
  );
}

export default DecisionSummary;