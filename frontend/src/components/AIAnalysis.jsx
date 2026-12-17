
function AIAnalysis({ aiContext, aiResult }) {
  if (!aiContext) {
    return (
      <section className="card ai-analysis">
        <div className="card-header">
          <h2>AI Analysis</h2>
          <span>WAITING</span>
        </div>

        <p className="description">
          Generate a pre-flight briefing to prepare
          aviation data for AI analysis.
        </p>
      </section>
    );
  }

  const weatherSources = [];

  if (aiContext.currentWeather?.departure) {
    weatherSources.push(`${aiContext.route.departure} METAR`);
  }

  if (aiContext.currentWeather?.destination) {
    weatherSources.push(`${aiContext.route.destination} METAR`);
  }

  if (aiContext.forecast?.departure) {
    weatherSources.push(`${aiContext.route.departure} TAF`);
  }

  if (aiContext.forecast?.destination) {
    weatherSources.push(`${aiContext.route.destination} TAF`);
  }

  const status = aiResult?.status || "AI_NOT_CONFIGURED";

  const statusLabels = {
    AI_ANALYSIS_COMPLETE: "GEMINI ANALYSIS COMPLETE",
    AI_ANALYSIS_UNAVAILABLE: "GEMINI TEMPORARILY UNAVAILABLE",
    AI_NOT_CONFIGURED: "LOCAL ANALYSIS AVAILABLE",
  };

  const statusMessages = {
    AI_ANALYSIS_COMPLETE:
      "Gemini successfully analysed the supplied aviation context.",

    AI_ANALYSIS_UNAVAILABLE:
      aiResult?.message ||
      "Gemini is temporarily unavailable. The local AeroMind briefing remains available.",

    AI_NOT_CONFIGURED:
      aiResult?.message ||
      "Gemini is not configured. AeroMind is using its local decision-support logic.",
  };

  return (
    <section className="card ai-analysis">

      <div className="card-header">
        <h2>AI Analysis</h2>
        <span>AI-READY CONTEXT</span>
      </div>

      <div className="ai-route">
        <strong>{aiContext.route.departure}</strong>
        <span>→</span>
        <strong>{aiContext.route.destination}</strong>
      </div>

      <div className="ai-analysis-grid">

        <div className="ai-analysis-item">
          <span>Risk Score</span>
          <strong>
            {aiContext.operationalRisk?.score ?? "N/A"}
            {aiContext.operationalRisk?.score != null ? " / 100" : ""}
          </strong>
        </div>

        <div className="ai-analysis-item">
          <span>Risk Level</span>
          <strong>
            {aiContext.operationalRisk?.level || "UNKNOWN"}
          </strong>
        </div>

        <div className="ai-analysis-item">
          <span>Weather Sources</span>
          <strong>{weatherSources.length}</strong>
        </div>

        <div className="ai-analysis-item">
          <span>Operational Notices</span>
          <strong>
            {aiContext.operationalNotices?.length || 0}
          </strong>
        </div>

      </div>

      <div className="ai-section">
        <h3>AI Input Summary</h3>

        <p>
          AeroMind prepared the selected route, current weather,
          forecast, operational risk and available operational
          notices as structured context for analysis.
        </p>
      </div>

      <div className="ai-section">
        <h3>Analysis Targets</h3>

        <ul className="ai-target-list">
          {(aiContext.instructions || []).map(
            (instruction, index) => (
              <li key={index}>{instruction}</li>
            )
          )}
        </ul>
      </div>

      <div className="ai-section">
        <h3>Gemini AI Status</h3>

        <p>
          <strong>
            {statusLabels[status] || status}
          </strong>
        </p>

        <p>{statusMessages[status] || aiResult?.message || "AI status unavailable."}</p>

        {status === "AI_ANALYSIS_COMPLETE" && (
          <p>
            Model: {aiResult?.model || "Gemini"}
          </p>
        )}

        {aiResult?.status === "AI_ANALYSIS_COMPLETE" &&
          aiResult?.analysis && (
            <div className="ai-section">
              <h3>Gemini Generated Analysis</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {aiResult.analysis}
              </p>
            </div>
          )}
      </div>

      <div className="ai-status">
        <span className="ai-status-dot"></span>
        <span>
          Structured aviation context prepared by AeroMind.
        </span>
      </div>

      <div className="briefing-disclaimer">
        AeroMind provides software-based operational
        decision support. AI-generated information does
        not constitute flight clearance, dispatch
        authorization or an official aviation assessment.
      </div>

    </section>
  );
}

export default AIAnalysis;
