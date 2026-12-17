
import { airports } from "../data/flightData";

function FlightSelector({
  departure,
  destination,
  setDeparture,
  setDestination,
  generateBriefing,
  briefingGenerated,
}) {
  const airportList = Object.values(airports).sort(
    (a, b) => a.city.localeCompare(b.city)
  );

  const handleDepartureChange = (e) => {
    const newDeparture = e.target.value;
    setDeparture(newDeparture);

    if (newDeparture === destination) {
      const firstAvailableDestination = airportList.find(
        (airport) => airport.code !== newDeparture
      );

      if (firstAvailableDestination) {
        setDestination(firstAvailableDestination.code);
      }
    }
  };

  const handleGenerateBriefing = () => {
    console.log("Generate briefing button clicked");
    generateBriefing();
  };

  const getAirportLabel = (code) => {
    const airport = airports[code];
    if (!airport) return code;

    return `${airport.code} · ${airport.city}`;
  };

  return (
    <section className="card flight-selector">
      <div className="card-header">
        <div>
          <h2>Flight Selection</h2>

          <p className="selector-subtitle">
            Select any departure and destination airport
            to generate operational decision support.
          </p>
        </div>

        <span className="route-input-badge">
          ✈ ROUTE INPUT
        </span>
      </div>

      <div className="flight-selector-form">

        {/* DEPARTURE AIRPORT */}
        <div className="selector-group airport-field">
          <label htmlFor="departure" className="airport-label">
            <span className="airport-label-icon">🛫</span>
            DEPARTURE AIRPORT
          </label>

          <div className="airport-select-wrapper">
            <select
              id="departure"
              className="airport-select"
              value={departure}
              onChange={handleDepartureChange}
            >
              {airportList.map((airport) => (
                <option
                  value={airport.code}
                  key={airport.code}
                >
                  {airport.code} · {airport.city}
                </option>
              ))}
            </select>
          </div>

          <span className="airport-helper">
            Select your originating airport
          </span>
        </div>

        {/* DESTINATION AIRPORT */}
        <div className="selector-group airport-field">
          <label htmlFor="destination" className="airport-label">
            <span className="airport-label-icon">🛬</span>
            DESTINATION AIRPORT
          </label>

          <div className="airport-select-wrapper">
            <select
              id="destination"
              className="airport-select"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              {airportList
                .filter((airport) => airport.code !== departure)
                .map((airport) => (
                  <option
                    value={airport.code}
                    key={airport.code}
                  >
                    {airport.code} · {airport.city}
                  </option>
                ))}
            </select>
          </div>

          <span className="airport-helper">
            Select your arrival airport
          </span>
        </div>

        {/* GENERATE BUTTON */}
        <button
          type="button"
          className="generate-button"
          onClick={handleGenerateBriefing}
          disabled={
            briefingGenerated ||
            departure === destination
          }
        >
          {briefingGenerated
            ? "Briefing Generated ✓"
            : "✦ Generate Pre-Flight Briefing"}
        </button>
      </div>

      {/* ROUTE FOOTER */}
      <div className="selector-footer">
        <span className="route-footer-label">
          SELECTED FLIGHT ROUTE
        </span>

        <strong>
          {getAirportLabel(departure)}
          {"  →  "}
          {getAirportLabel(destination)}
        </strong>

        <span>
          Live aviation data will be evaluated after route selection.
        </span>
      </div>
    </section>
  );
}

export default FlightSelector;
