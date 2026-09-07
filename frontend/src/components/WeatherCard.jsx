function WeatherCard() {
  return (
    <section className="card weather-card">
      <div className="card-header">
        <h2>Weather Overview</h2>
        <span>METAR / TAF</span>
      </div>

      <div className="weather-grid">
        <div className="metric">
          <p>Wind</p>
          <strong>240°</strong>
          <small>12 kt</small>
        </div>

        <div className="metric">
          <p>Visibility</p>
          <strong>8.0</strong>
          <small>km</small>
        </div>

        <div className="metric">
          <p>Cloud</p>
          <strong>BKN</strong>
          <small>2,500 ft</small>
        </div>

        <div className="metric">
          <p>Temperature</p>
          <strong>29°</strong>
          <small>C</small>
        </div>
      </div>
    </section>
  );
}

export default WeatherCard;