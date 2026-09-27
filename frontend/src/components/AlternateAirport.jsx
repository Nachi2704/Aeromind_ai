function AlternateAirport({ alternate }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2>Alternate Airport</h2>
      </div>

      <div className="info-row">
        <span>Suggested</span>
        <strong>{alternate.airport}</strong>
      </div>

      <div className="info-row">
        <span>Reason</span>
        <span className="muted">
          {alternate.reason}
        </span>
      </div>
    </div>
  );
}

export default AlternateAirport;