function FlightSelector({
  departure,
  destination,
  setDeparture,
  setDestination,
  generateBriefing,
  briefingGenerated,
}) {
  return (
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
  );
}

export default FlightSelector;