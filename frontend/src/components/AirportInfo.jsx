function AirportInfo({ departure }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2>Airport Information</h2>
      </div>

      <div className="info-row">
        <span>Departure</span>
        <strong>{departure.code}</strong>
      </div>

      <div className="info-row">
        <span>Runway</span>
        <strong>{departure.runway}</strong>
      </div>

      <div className="info-row">
        <span>Elevation</span>
        <strong>{departure.elevation}</strong>
      </div>
    </div>
  );
}

export default AirportInfo;