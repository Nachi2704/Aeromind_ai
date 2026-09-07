function AirportInfo({ departure }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2>Airport Information</h2>
      </div>

      <div className="info-row">
        <span>Departure</span>
        <strong>{departure}</strong>
      </div>

      <div className="info-row">
        <span>Runway</span>
        <strong>09 / 27</strong>
      </div>

      <div className="info-row">
        <span>Elevation</span>
        <strong>14 ft</strong>
      </div>
    </div>
  );
}

export default AirportInfo;