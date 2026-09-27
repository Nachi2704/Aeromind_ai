function Section({ title, children, className = "" }) {
  return (
    <section className={`ai-briefing-section ${className}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function TextBlock({ value }) {
  if (!value) {
    return (
      <p className="ai-empty-text">
        No additional information available.
      </p>
    );
  }

  return <p>{value}</p>;
}

function ListBlock({ items }) {
  if (!items || items.length === 0) {
    return (
      <p className="ai-empty-text">
        No significant items identified.
      </p>
    );
  }

  return (
    <ul className="ai-briefing-list">
      {items.map((item, index) => {
        const text =
          typeof item === "string"
            ? item
            : item?.message ||
              item?.title ||
              item?.description ||
              JSON.stringify(item);

        return (
          <li key={index}>
            <span className="ai-list-marker">•</span>
            <span>{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

function AIBriefing({ aiBriefing }) {
  if (!aiBriefing) {
    return (
      <section className="card ai-briefing-card">
        <div className="card-header">
          <div>
            <h2>AeroMind AI Briefing</h2>
            <p className="selector-subtitle">
              AI-assisted operational decision support
            </p>
          </div>

          <span>AI DECISION SUPPORT</span>
        </div>

        <div className="ai-briefing-empty">
          Generate a pre-flight briefing to view the
          operational assessment.
        </div>
      </section>
    );
  }

  const {
    departure,
    destination,
    score,
    level,
    action,
    weather,
    situation,
    primaryConcerns,
    forecastConcerns,
    operationalImpact,
    recommendation,
    recommendedAction,
    alternate,
    alternateConsideration,
    dataConfidence,
    dataSources,
    factors,
    reasoning,
    operationalNotices,
    realAIAnalysis,
    model,
    generatedAt,
  } = aiBriefing;

  const finalAction =
    recommendedAction ||
    action ||
    recommendation ||
    "REVIEW BEFORE DEPARTURE";

  const finalSituation =
    situation ||
    weather ||
    "Operational assessment generated from the available aviation data.";

  const finalAlternate =
    alternateConsideration ||
    alternate?.reason ||
    (alternate?.airport
      ? `${alternate.airport} is available as the suggested alternate.`
      : null);

  const confidence =
    dataConfidence ||
    (dataSources?.length
      ? "GOOD DATA COVERAGE"
      : "LIMITED DATA COVERAGE");

  const modelName =
    model || "AeroMind Decision Support Logic";

  return (
    <section className="card ai-briefing-card">

      {/* HEADER */}
      <div className="card-header ai-briefing-header">
        <div>
          <h2>AeroMind AI Briefing</h2>

          <p className="selector-subtitle">
            AI-assisted operational decision support based
            on current aviation data.
          </p>
        </div>

        <div className="ai-header-badge">
          <span className="ai-status-dot"></span>
          AI DECISION SUPPORT
        </div>
      </div>


      {/* ROUTE SUMMARY */}
      <div className="ai-route-summary">

        <div className="ai-route-block">
          <span>SELECTED ROUTE</span>

          <strong>
            {departure || "----"} → {destination || "----"}
          </strong>
        </div>

        <div className="ai-route-divider"></div>

        <div className="ai-route-block">
          <span>RISK ASSESSMENT</span>

          <strong
            className={`ai-risk-${String(
              level || ""
            )
              .toLowerCase()
              .replaceAll(" ", "-")}`}
          >
            {level || "UNKNOWN"}
          </strong>
        </div>

        <div className="ai-route-divider"></div>

        <div className="ai-route-block">
          <span>RISK SCORE</span>

          <strong>
            {score != null ? `${score} / 100` : "N/A"}
          </strong>
        </div>

      </div>


      {/* SITUATION */}
      <Section title="Situation">
        <TextBlock value={finalSituation} />
      </Section>


      {/* PRIMARY CONCERNS */}
      <Section title="Primary Operational Concerns">

        <ListBlock
          items={
            primaryConcerns ||
            reasoning ||
            factors?.map((factor) => factor.message) ||
            []
          }
        />

      </Section>


      {/* FORECAST */}
      <Section title="Forecast Outlook">

        <ListBlock
          items={forecastConcerns || []}
        />

      </Section>


      {/* OPERATIONAL IMPACT */}
      <Section title="Operational Impact">

        <ListBlock
          items={operationalImpact || []}
        />

      </Section>


      {/* RECOMMENDATION */}
      <Section
        title="Recommended Action"
        className="ai-recommendation-section"
      >

        <div
          className={`ai-recommendation-box ai-recommendation-${String(
            level || ""
          )
            .toLowerCase()
            .replaceAll(" ", "-")}`}
        >

          <div className="ai-recommendation-label">
            SOFTWARE ASSESSMENT
          </div>

          <strong>{finalAction}</strong>

          {recommendation &&
            recommendation !== finalAction && (
              <p>{recommendation}</p>
            )}

        </div>

      </Section>


      {/* ALTERNATE */}
      <Section title="Alternate Consideration">

        {alternate?.airport ? (
          <div className="ai-alternate-box">

            <div>
              <span>Suggested Alternate</span>

              <strong>
                {alternate.airport}
              </strong>
            </div>

            <p>
              {finalAlternate ||
                "Review alternate airport suitability using authoritative operational information."}
            </p>

          </div>
        ) : (
          <TextBlock
            value={
              finalAlternate ||
              "No alternate airport information is available in the current assessment."
            }
          />
        )}

      </Section>


      {/* DATA COVERAGE */}
      <Section title="Data Coverage">

        <div className="ai-data-grid">

          <div className="ai-data-item">
            <span>Confidence</span>
            <strong>{confidence}</strong>
          </div>

          <div className="ai-data-item">
            <span>Sources</span>
            <strong>
              {dataSources?.length ||
                operationalNotices?.length ||
                0}
            </strong>
          </div>

          <div className="ai-data-item">
            <span>AI Model</span>
            <strong>{modelName}</strong>
          </div>

        </div>

        {dataSources?.length > 0 && (
          <div className="ai-source-list">

            {dataSources.map(
              (source, index) => (
                <span
                  key={index}
                  className="ai-source-pill"
                >
                  {source}
                </span>
              )
            )}

          </div>
        )}

      </Section>


      {/* REAL GEMINI ANALYSIS */}
      {realAIAnalysis && (
        <Section
          title="AI Analysis"
          className="ai-real-analysis"
        >

          <div className="ai-analysis-meta">
            <span>GENERATIVE AI</span>

            <strong>
              {modelName}
            </strong>
          </div>

          <div className="ai-analysis-content">
            {String(realAIAnalysis)
              .split(/\n+/)
              .filter(Boolean)
              .map((paragraph, index) => {

                const cleaned =
                  paragraph
                    .replace(/\*\*/g, "")
                    .replace(/^#+\s*/, "")
                    .replace(/^[-*]\s*/, "")
                    .replace(/^---+$/, "")
                    .trim();

                if (!cleaned) {
                  return null;
                }

                const isHeading =
                  /^[0-9]+\.\s/.test(cleaned) ||
                  cleaned.endsWith(":");

                if (isHeading) {
                  return (
                    <h4 key={index}>
                      {cleaned}
                    </h4>
                  );
                }

                return (
                  <p key={index}>
                    {cleaned}
                  </p>
                );
              })}
          </div>

        </Section>
      )}


      {/* FOOTER */}
      <div className="ai-briefing-footer">

        <span>
          {generatedAt
            ? `Generated ${new Date(
                generatedAt
              ).toLocaleString()}`
            : "Generated from current route data"}
        </span>

        <span>
          Software-generated decision support only
        </span>

      </div>

    </section>
  );
}

export default AIBriefing;