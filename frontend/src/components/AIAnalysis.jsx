function AIAnalysis({ aiContext }) {
  if (!aiContext) {
    return (
      <section className="card ai-analysis">
        <div className="card-header">
          <h2>AI Analysis</h2>
          <span>WAITING</span>
        </div>

        <p className="description">
          Generate a pre-flight briefing to
          prepare the aviation data for AI analysis.
        </p>
      </section>
    );
  }

  const weatherSources = [];

  if (aiContext.currentWeather?.departure) {
    weatherSources.push(
      `${aiContext.route.departure} METAR`
    );
  }

  if (aiContext.currentWeather?.destination) {
    weatherSources.push(
      `${aiContext.route.destination} METAR`
    );
  }

  if (aiContext.forecast?.departure) {
    weatherSources.push(
      `${aiContext.route.departure} TAF`
    );
  }

  if (aiContext.forecast?.destination) {
    weatherSources.push(
      `${aiContext.route.destination} TAF`
    );
  }

  return (
    <section className="card ai-analysis">

      <div className="card-header">
        <h2>AI Analysis</h2>

        <span>
          AI-READY CONTEXT
        </span>
      </div>

      {/* ROUTE */}

      <div className="ai-route">
        <strong>
          {aiContext.route.departure}
        </strong>

        <span>→</span>

        <strong>
          {aiContext.route.destination}
        </strong>
      </div>

      {/* RISK */}

      <div className="ai-analysis-grid">

        <div className="ai-analysis-item">
          <span>Risk Score</span>

          <strong>
            {aiContext.operationalRisk.score}
            {" / 100"}
          </strong>
        </div>

        <div className="ai-analysis-item">
          <span>Risk Level</span>

          <strong>
            {aiContext.operationalRisk.level}
          </strong>
        </div>

        <div className="ai-analysis-item">
          <span>Weather Sources</span>

          <strong>
            {weatherSources.length}
          </strong>
        </div>

        <div className="ai-analysis-item">
          <span>Operational Notices</span>

          <strong>
            {aiContext.operationalNotices.length}
          </strong>
        </div>

      </div>

      {/* AI INPUT */}

      <div className="ai-section">

        <h3>
          AI Input Summary
        </h3>

        <p>
          AeroMind has prepared the selected
          route, current weather, forecast,
          operational risk and operational notices
          as structured context for AI analysis.
        </p>

      </div>

      {/* ANALYSIS TARGETS */}

      <div className="ai-section">

        <h3>
          Analysis Targets
        </h3>

        <ul className="ai-target-list">

          {aiContext.instructions.map(
            (instruction, index) => (
              <li key={index}>
                {instruction}
              </li>
            )
          )}

        </ul>

      </div>

      {/* STATUS */}

      <div className="ai-status">

        <span className="ai-status-dot"></span>

        <span>
          Structured aviation context ready
          for future AI model integration
        </span>

      </div>

      {/* DISCLAIMER */}

      <div className="briefing-disclaimer">

        AI Analysis currently prepares structured
        decision-support context. No external AI
        model is being used in this demonstration.
        AeroMind does not issue flight clearance or
        dispatch authorization.

      </div>

    </section>
  );
}

export default AIAnalysis;