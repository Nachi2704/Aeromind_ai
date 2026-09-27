function DestinationWeatherCard({
  metar,
  airport,
}) {
  if (!metar) {
    return (
      <section className="card weather-card">

        <div className="card-header">
          <h2>Destination Weather</h2>
          <span>LIVE METAR</span>
        </div>

        <div className="loading-state">
          <div className="loading-dot"></div>

          <p>
            Loading live weather for {airport}...
          </p>
        </div>

      </section>
    );
  }

  return (
    <section className="card weather-card">

      <div className="card-header">
        <h2>Destination Weather</h2>
        <span>LIVE METAR</span>
      </div>

      <div className="weather-grid">

        <div className="metric">
          <p>Airport</p>

          <strong>
            {airport}
          </strong>

          <small>
            Destination
          </small>
        </div>

        <div className="metric">
          <p>Wind</p>

          <strong>
            {metar.wdir ?? "N/A"}°
          </strong>

          <small>
            {metar.wspd != null
              ? `${metar.wspd} kt`
              : "N/A"}
          </small>
        </div>

        <div className="metric">
          <p>Visibility</p>

          <strong>
            {metar.visib ?? "N/A"}
          </strong>

          <small>
            SM
          </small>
        </div>

        <div className="metric">
          <p>Temperature</p>

          <strong>
            {metar.temp ?? "N/A"}°
          </strong>

          <small>
            C
          </small>
        </div>

      </div>

    </section>
  );
}

export default DestinationWeatherCard;