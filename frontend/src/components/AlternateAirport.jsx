function AlternateAirport() {
  return (
    <div className="card">
      <div className="card-header">
        <h2>Alternate Airport</h2>
      </div>

      <div className="info-row">
        <span>Suggested</span>
        <strong>VAJJ</strong>
      </div>

      <div className="info-row">
        <span>Reason</span>
        <span className="muted">
          Weather / operational backup
        </span>
      </div>
    </div>
  );
}

export default AlternateAirport;