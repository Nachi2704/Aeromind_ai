import { useState } from "react";
import "./App.css";
import Header from "./components/Header"; 
import FlightSelector from "./components/FlightSelector";
import WeatherCard from "./components/WeatherCard";
import RiskCard from "./components/RiskCard";
import NotamCard from "./components/NotamCard";
import RouteMap from "./components/RouteMap";
import AirportInfo from "./components/AirportInfo";
import DecisionSummary from "./components/DecisionSummary";
import AlternateAirport from "./components/AlternateAirport";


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
<FlightSelector
  departure={departure}
  destination={destination}
  setDeparture={setDeparture}
  setDestination={setDestination}
  generateBriefing={generateBriefing}
  briefingGenerated={briefingGenerated}
/>

      {/* MAIN GRID */}
      <main className="dashboard-grid">

       {/* WEATHER */}
<WeatherCard />

       {/* RISK */}
<RiskCard />

        {/* NOTAM */}
<NotamCard />

        {/* ROUTE & TERRAIN */}
<RouteMap />

      </main>

      {/* LOWER CARDS */}
      <section className="lower-grid">

       {/* AIRPORT */}
<AirportInfo departure={departure} />

       {/* AI SUMMARY */}
<DecisionSummary />
{/* ALTERNATE */}
<AlternateAirport />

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