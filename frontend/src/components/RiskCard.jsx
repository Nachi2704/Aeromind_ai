function RiskCard() {
  return (
    <section className="card risk-card">
      <div className="card-header">
        <h2>Operational Risk</h2>
      </div>

      <div className="risk-content">
        <div className="risk-circle">
          <strong>42</strong>
          <span>/ 100</span>
        </div>

        <div>
          <p className="muted">
            Current Assessment
          </p>

          <h3 className="risk-title">
            PROCEED WITH CAUTION
          </h3>

          <p className="description">
            Main contributors are moderate weather
            uncertainty and an operational NOTAM.
            No critical terrain issue detected in
            this demonstration scenario.
          </p>
        </div>
      </div>
    </section>
  );
}

export default RiskCard;