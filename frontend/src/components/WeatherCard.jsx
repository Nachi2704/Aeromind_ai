function WeatherCard({ weather, metar }) {
  if (!metar) {
    return (
      <section className="card weather-card">
        <div className="card-header">
          <h2>Weather Overview</h2>
          <span>LIVE METAR</span>
        </div>

        <div className="loading-state">
          <div className="loading-dot"></div>
          <p>Loading live weather data...</p>
        </div>
      </section>
    );
  }

  const liveWeather = {
    wind: `${metar.wdir ?? "N/A"}°`,
    windSpeed:
      metar.wspd != null
        ? `${metar.wspd} kt`
        : "N/A",
    visibility:
      metar.visib ?? "N/A",
    visibilityUnit: "SM",
    cloud:
      metar.clouds?.[0]?.cover || "N/A",
    cloudBase:
      metar.clouds?.[0]?.base != null
        ? `${metar.clouds[0].base} ft`
        : "N/A",
    temperature:
      metar.temp ?? "N/A",
    temperatureUnit: "C",
  };

  return (
    <section className="card weather-card">

      <div className="card-header">
        <h2>Weather Overview</h2>
        <span>LIVE METAR</span>
      </div>

      <div className="weather-grid">

        <div className="metric">
          <p>Wind</p>
          <strong>
            {liveWeather.wind}
          </strong>
          <small>
            {liveWeather.windSpeed}
          </small>
        </div>

        <div className="metric">
          <p>Visibility</p>
          <strong>
            {liveWeather.visibility}
          </strong>
          <small>
            {liveWeather.visibilityUnit}
          </small>
        </div>

        <div className="metric">
          <p>Cloud</p>
          <strong>
            {liveWeather.cloud}
          </strong>
          <small>
            {liveWeather.cloudBase}
          </small>
        </div>

        <div className="metric">
          <p>Temperature</p>
          <strong>
            {liveWeather.temperature}°
          </strong>
          <small>
            {liveWeather.temperatureUnit}
          </small>
        </div>

      </div>

    </section>
  );
}

export default WeatherCard;