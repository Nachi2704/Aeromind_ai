import { useState } from "react";
import "./App.css";

function App() {
  const [departure, setDeparture] = useState("VABB");
  const [destination, setDestination] = useState("VIDP");
  const [briefingGenerated, setBriefingGenerated] = useState(false);

  const generateBriefing = () => {
    setBriefingGenerated(true);

    setTimeout(() => {
      setBriefingGenerated(false);
    }, 2500);
  };

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div>
          <h1>AeroMind AI</h1>
          <p>Aviation Operational Decision Support System</p>
        </div>

        <span className="demo-badge">
          DEMO DATA
        </span>
      </header>

      {/* FLIGHT SELECTION */}
      <section className="flight-controls">
        <div className="input-group">
          <label>Departure</label>

          <select
            value={departure}
            onChange={(e) => setDeparture(e.target.value)}
          >
            <option value="VABB">VABB · Mumbai</option>
            <option value="VIDP">VIDP · Delhi</option>
            <option value="VOBL">VOBL · Bengaluru</option>
          </select>
        </div>

        <div className="input-group">
          <label>Destination</label>

          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            <option value="VIDP">VIDP · Delhi</option>
            <option value="VABB">VABB · Mumbai</option>
            <option value="VOBL">VOBL · Bengaluru</option>
          </select>
        </div>

        <button
          className="briefing-button"
          onClick={generateBriefing}
        >
          {briefingGenerated
            ? "Briefing Generated ✓"
            : "Generate Pre-Flight Briefing"}
        </button>
      </section>

      {/* MAIN GRID */}
      <main className="dashboard-grid">

        {/* WEATHER */}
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

        {/* RISK */}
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

        {/* NOTAM */}
        <section className="card">
          <div className="card-header">
            <h2>NOTAM Intelligence</h2>
          </div>

          <div className="alert">
            <span className="dot amber"></span>

            <div>
              <strong>Taxiway Work</strong>
              <p>Operational impact: Moderate</p>
            </div>
          </div>

          <div className="alert">
            <span className="dot green"></span>

            <div>
              <strong>Runway Available</strong>
              <p>No closure detected</p>
            </div>
          </div>

          <div className="alert">
            <span className="dot amber"></span>

            <div>
              <strong>Temporary Procedure</strong>
              <p>Review before departure</p>
            </div>
          </div>
        </section>

        {/* ROUTE & TERRAIN */}
        <section className="card">
          <div className="card-header">
            <h2>Route & Terrain</h2>
          </div>

          <div className="map">

            <div className="route-line"></div>

            <div className="airport-marker departure-marker">
              <span>VABB</span>
            </div>

            <div className="airport-marker destination-marker">
              <span>VIDP</span>
            </div>

          </div>

          <div className="info-row">
            <span>Terrain Status</span>
            <strong>Clear</strong>
          </div>
        </section>

      </main>

      {/* LOWER CARDS */}
      <section className="lower-grid">

        {/* AIRPORT */}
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

        {/* AI SUMMARY */}
        <div className="card">
          <div className="card-header">
            <h2>AI Decision Summary</h2>
          </div>

          <p className="description">
            Weather is currently acceptable for the
            demonstration route. Review active
            operational notices and reassess wind
            and visibility immediately before departure.
          </p>
        </div>

        {/* ALTERNATE */}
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

      </section>

      {/* STATUS */}
      <div className="system-status">
        {briefingGenerated
          ? `Pre-flight briefing generated for ${departure} → ${destination}`
          : "System ready · Live aviation API integration will be added next"}
      </div>
    </div>
  );
}

export default App;