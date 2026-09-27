import { useEffect, useState } from "react";
import {
  getBriefings,
  getBriefingById,
} from "../services/api";

function BriefingHistory({
  refreshKey = 0,
}) {
  const [briefings, setBriefings] =
    useState([]);

  const [selectedBriefing, setSelectedBriefing] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [error, setError] =
    useState(null);

  const loadBriefings = async () => {
    setLoading(true);
    setError(null);

    try {
      const data =
        await getBriefings();

      setBriefings(
        data?.briefings || []
      );
    } catch (err) {
      console.error(
        "Briefing history error:",
        err
      );

      setError(
        err.message ||
          "Unable to load briefing history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBriefings();
  }, [refreshKey]);

  const viewBriefing = async (id) => {
    setDetailsLoading(true);
    setError(null);

    try {
      const data =
        await getBriefingById(id);

      setSelectedBriefing(
        data?.briefing || null
      );
    } catch (err) {
      console.error(
        "Briefing details error:",
        err
      );

      setError(
        err.message ||
          "Unable to load briefing."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeBriefing = () => {
    setSelectedBriefing(null);
  };

  const formatDate = (date) => {
    if (!date) {
      return "Unknown date";
    }

    return new Date(date).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  const getRiskClass = (level) => {
    if (level === "CRITICAL") {
      return "critical";
    }

    if (level === "HIGH RISK") {
      return "high";
    }

    if (
      level ===
      "PROCEED WITH CAUTION"
    ) {
      return "caution";
    }

    return "low";
  };

  if (loading) {
    return (
      <section className="card briefing-history">
        <div className="card-header">
          <h2>Briefing History</h2>
          <span>HISTORY</span>
        </div>

        <div className="loading-state">
          <div className="loading-dot"></div>

          <p>
            Loading briefing history...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card briefing-history">

      <div className="card-header">
        <div>
          <h2>Briefing History</h2>

          <p className="selector-subtitle">
            Previously generated AeroMind
            operational briefings.
          </p>
        </div>

        <span>
          {briefings.length} SAVED
        </span>
      </div>

      {error && (
        <div className="empty-state">
          <strong>
            Unable to load history
          </strong>

          <p>{error}</p>
        </div>
      )}

      {!error &&
        briefings.length === 0 && (
          <div className="empty-state">
            <strong>
              No briefing history
            </strong>

            <p>
              Generate a pre-flight briefing
              to create your first saved
              record.
            </p>
          </div>
        )}

      {!error &&
        briefings.length > 0 &&
        !selectedBriefing && (
          <div className="briefing-history-list">

            {briefings.map(
              (briefing) => (
                <div
                  className="history-item"
                  key={briefing.id}
                >

                  <div className="history-route">
                    <strong>
                      {briefing.departure}
                    </strong>

                    <span>→</span>

                    <strong>
                      {briefing.destination}
                    </strong>
                  </div>

                  <div className="history-risk">

                    <strong>
                      {briefing.risk_score}
                      {" / 100"}
                    </strong>

                    <span
                      className={`history-risk-level ${getRiskClass(
                        briefing.risk_level
                      )}`}
                    >
                      {briefing.risk_level}
                    </span>

                  </div>

                  <div className="history-details">

                    <span>
                      {formatDate(
                        briefing.created_at
                      )}
                    </span>

                    {briefing.ai_model && (
                      <span>
                        AI:{" "}
                        {briefing.ai_model}
                      </span>
                    )}

                    <button
                      type="button"
                      className="history-view-button"
                      onClick={() =>
                        viewBriefing(
                          briefing.id
                        )
                      }
                    >
                      View Briefing
                    </button>

                  </div>

                </div>
              )
            )}

          </div>
        )}

      {detailsLoading && (
        <div className="loading-state">
          <div className="loading-dot"></div>

          <p>
            Loading saved briefing...
          </p>
        </div>
      )}

      {selectedBriefing && (
        <div className="saved-briefing-details">

          <div className="saved-briefing-top">

            <button
              type="button"
              className="history-back-button"
              onClick={closeBriefing}
            >
              ← Back to History
            </button>

            <span>
              SAVED BRIEFING
            </span>

          </div>

          <div className="saved-briefing-route">
            <strong>
              {selectedBriefing.departure}
            </strong>

            <span>→</span>

            <strong>
              {selectedBriefing.destination}
            </strong>
          </div>

          <div className="saved-briefing-status">

            <div>
              <span>Risk Score</span>

              <strong>
                {selectedBriefing.risk_score}
                {" / 100"}
              </strong>
            </div>

            <div>
              <span>Assessment</span>

              <strong
                className={`history-risk-level ${getRiskClass(
                  selectedBriefing.risk_level
                )}`}
              >
                {selectedBriefing.risk_level}
              </strong>
            </div>

            <div>
              <span>Generated</span>

              <strong>
                {formatDate(
                  selectedBriefing.created_at
                )}
              </strong>
            </div>

          </div>

          {selectedBriefing.situation && (
            <div className="saved-briefing-section">

              <h3>
                Situation
              </h3>

              <p>
                {selectedBriefing.situation}
              </p>

            </div>
          )}

          {selectedBriefing.recommended_action && (
            <div className="saved-briefing-action">

              <span>
                Recommended Action
              </span>

              <strong>
                {
                  selectedBriefing
                    .recommended_action
                }
              </strong>

            </div>
          )}

          {selectedBriefing.primary_concerns?.length >
            0 && (
            <div className="saved-briefing-section">

              <h3>
                Primary Concerns
              </h3>

              <ul>
                {selectedBriefing.primary_concerns.map(
                  (item, index) => (
                    <li key={index}>
                      {item}
                    </li>
                  )
                )}
              </ul>

            </div>
          )}

          {selectedBriefing.forecast_concerns?.length >
            0 && (
            <div className="saved-briefing-section">

              <h3>
                Forecast Concerns
              </h3>

              <ul>
                {selectedBriefing.forecast_concerns.map(
                  (item, index) => (
                    <li key={index}>
                      {item}
                    </li>
                  )
                )}
              </ul>

            </div>
          )}

          {selectedBriefing.operational_impact?.length >
            0 && (
            <div className="saved-briefing-section">

              <h3>
                Operational Impact
              </h3>

              <ul>
                {selectedBriefing.operational_impact.map(
                  (item, index) => (
                    <li key={index}>
                      {item}
                    </li>
                  )
                )}
              </ul>

            </div>
          )}

          {selectedBriefing.alternate_airport && (
            <div className="saved-briefing-section">

              <h3>
                Alternate Consideration
              </h3>

              <p>
                {
                  selectedBriefing
                    .alternate_airport
                }

                {selectedBriefing.alternate_reason &&
                  ` — ${selectedBriefing.alternate_reason}`}
              </p>

            </div>
          )}

          {selectedBriefing.ai_analysis && (
            <div className="saved-briefing-section">

              <h3>
                Gemini AI Analysis
              </h3>

              <p className="saved-ai-analysis">
                {
                  selectedBriefing.ai_analysis
                }
              </p>

              {selectedBriefing.ai_model && (
                <span className="saved-ai-model">
                  Model:{" "}
                  {selectedBriefing.ai_model}
                </span>
              )}

            </div>
          )}

          <div className="briefing-disclaimer">
            This saved record contains
            software-generated decision support
            based on the aviation data available
            when the briefing was created. It is
            not an authoritative flight clearance
            or dispatch authorization.
          </div>

        </div>
      )}

    </section>
  );
}

export default BriefingHistory;