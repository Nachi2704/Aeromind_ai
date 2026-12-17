
import { useState, useEffect } from "react";
import "./App.css";

import Header from "./components/Header";
import FlightSelector from "./components/FlightSelector";
import WeatherCard from "./components/WeatherCard";
import RiskCard from "./components/RiskCard";
import NotamCard from "./components/NotamCard";
import RouteMap from "./components/RouteMap";
import RouteIntelligence from "./components/RouteIntelligence";
import AirportInfo from "./components/AirportInfo";
import DecisionSummary from "./components/DecisionSummary";
import AlternateAirport from "./components/AlternateAirport";
import DestinationWeatherCard from "./components/DestinationWeatherCard";
import TAFCard from "./components/TAFCard";
import AIAnalysis from "./components/AIAnalysis";
import AIBriefing from "./components/AIBriefing";
import BriefingHistory from "./components/BriefingHistory";
import Login from "./components/Login";
import PDFReport from "./components/PDFReport";

import { buildFlightRoute } from "./data/flightData";
import generateDecisionBriefing from "./data/decisionEngine";
import buildAIContext from "./data/aiContext";
import generateAIBriefing from "./data/aiBriefingEngine";

import {
  getMetar,
  getTaf,
  getRisk,
  getNotams,
  analyzeWithAI,
  saveBriefing,
} from "./services/api";


function App() {
  // =====================================================
  // AUTHENTICATION
  // =====================================================

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("aeromind_user");

    if (!savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });


  // =====================================================
  // ROUTE SELECTION
  // =====================================================

  const [departure, setDeparture] = useState("VABB");
  const [destination, setDestination] = useState("VIDP");


  // =====================================================
  // UI STATE
  // =====================================================

  const [briefingGenerated, setBriefingGenerated] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [aiError, setAiError] = useState(null);
  const [aiNotice, setAiNotice] = useState(null);


  // =====================================================
  // LIVE AVIATION DATA
  // =====================================================

  const [metar, setMetar] = useState(null);
  const [destinationMetar, setDestinationMetar] = useState(null);

  const [taf, setTaf] = useState(undefined);
  const [destinationTaf, setDestinationTaf] = useState(undefined);

  const [risk, setRisk] = useState(null);

  const [notams, setNotams] = useState([]);
  const [notamsLoading, setNotamsLoading] = useState(true);

  const [aviationDataLoading, setAviationDataLoading] = useState(false);
  const [riskError, setRiskError] = useState(null);


  // =====================================================
  // BRIEFING / HISTORY
  // =====================================================

  const [briefing, setBriefing] = useState(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);


  // =====================================================
  // DYNAMIC ROUTE
  // =====================================================

  const selectedFlight = buildFlightRoute(
    departure,
    destination
  );


  // =====================================================
  // LOAD AVIATION DATA
  // =====================================================

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const fetchAviationData = async () => {
      setAviationDataLoading(true);

      setMetar(null);
      setDestinationMetar(null);

      setTaf(undefined);
      setDestinationTaf(undefined);

      setRisk(null);
      setRiskError(null);

      setNotams([]);
      setNotamsLoading(true);

      setBriefing(null);
      setBriefingGenerated(false);

      setAiError(null);
      setAiNotice(null);

      // Same airport validation
      if (departure === destination) {
        setRiskError(
          "Departure and destination airports must be different."
        );

        setAviationDataLoading(false);
        setNotamsLoading(false);
        return;
      }

      // ================================================
      // DEPARTURE METAR
      // ================================================

      try {
        const data = await getMetar(departure);

        if (!cancelled) {
          setMetar(
            Array.isArray(data) ? data[0] ?? null : data ?? null
          );
        }
      } catch (error) {
        console.error("Departure METAR error:", error);

        if (!cancelled) setMetar(null);
      }


      // ================================================
      // DESTINATION METAR
      // ================================================

      try {
        const data = await getMetar(destination);

        if (!cancelled) {
          setDestinationMetar(
            Array.isArray(data) ? data[0] ?? null : data ?? null
          );
        }
      } catch (error) {
        console.error("Destination METAR error:", error);

        if (!cancelled) setDestinationMetar(null);
      }


      // ================================================
      // DEPARTURE TAF
      // ================================================

      try {
        const data = await getTaf(departure);

        if (!cancelled) {
          setTaf(
            Array.isArray(data) ? data[0] ?? null : data ?? null
          );
        }
      } catch (error) {
        console.error("Departure TAF error:", error);

        if (!cancelled) setTaf(null);
      }


      // ================================================
      // DESTINATION TAF
      // ================================================

      try {
        const data = await getTaf(destination);

        if (!cancelled) {
          setDestinationTaf(
            Array.isArray(data) ? data[0] ?? null : data ?? null
          );
        }
      } catch (error) {
        console.error("Destination TAF error:", error);

        if (!cancelled) setDestinationTaf(null);
      }


      // ================================================
      // ROUTE RISK
      // ================================================

      try {
        const data = await getRisk(departure, destination);

        if (!cancelled) {
          if (data && typeof data === "object" && !data.error) {
            setRisk(data);
            setRiskError(null);
          } else {
            setRisk(null);
            setRiskError(
              data?.message ||
              data?.error ||
              "Risk API did not return valid risk information."
            );
          }
        }
      } catch (error) {
        console.error("Risk API error:", error);

        if (!cancelled) {
          setRisk(null);
          setRiskError(
            error.message || "Unable to retrieve route risk data."
          );
        }
      }


      // ================================================
      // DEPARTURE AND DESTINATION NOTAMS
      // ================================================

      try {
        const [departureData, destinationData] =
          await Promise.all([
            getNotams(departure),
            getNotams(destination),
          ]);

        if (!cancelled) {
          const departureNotams = (
            departureData?.notams || []
          ).map((notam) => ({
            ...notam,
            airport: departure,
            location: "Departure",
          }));

          const destinationNotams = (
            destinationData?.notams || []
          ).map((notam) => ({
            ...notam,
            airport: destination,
            location: "Destination",
          }));

          setNotams([
            ...departureNotams,
            ...destinationNotams,
          ]);
        }
      } catch (error) {
        console.error("NOTAM API error:", error);

        if (!cancelled) setNotams([]);
      } finally {
        if (!cancelled) {
          setNotamsLoading(false);
        }
      }

      if (!cancelled) {
        setAviationDataLoading(false);
      }
    };

    fetchAviationData();

    return () => {
      cancelled = true;
    };

  }, [user, departure, destination]);


  // =====================================================
  // GENERATE PRE-FLIGHT BRIEFING
  // =====================================================

  const generateBriefing = async () => {
    if (aiLoading) return;

    setAiError(null);
    setAiNotice(null);

    // ================================================
    // VALIDATE ROUTE
    // ================================================

    if (!selectedFlight) {
      setAiError(
        "Selected route is not available in the AeroMind airport database."
      );
      return;
    }

    if (departure === destination) {
      setAiError(
        "Departure and destination airports cannot be the same."
      );
      return;
    }

    // ================================================
    // VALIDATE RISK DATA
    // ================================================

   if (!risk || risk.status !== "READY") {
  setAiError(
    risk?.assessment ||
    riskError ||
    "Route risk assessment is unavailable. Please check aviation data."
  );
  return;
}

    setAiLoading(true);

    try {
      // ================================================
      // STEP 1: SOFTWARE DECISION ENGINE
      // ================================================

      const generatedBriefing = generateDecisionBriefing({
        departure,
        destination,
        risk,
        notams,
        departureMetar: metar,
        destinationMetar,
        departureTaf: taf,
        destinationTaf,
      });

      // ================================================
      // STEP 2: BUILD AI CONTEXT
      // ================================================

      const aiContext = buildAIContext({
        departure,
        destination,
        departureMetar: metar,
        destinationMetar,
        departureTaf: taf,
        destinationTaf,
        risk,
        notams,
        alternate: selectedFlight.alternate,
      });

      // ================================================
      // STEP 3: LOCAL AI BRIEFING
      // ================================================

      let aiBriefing = generateAIBriefing(aiContext);

      let aiResult = {
        status: "AI_NOT_CONFIGURED",
        message: "Local AeroMind analysis generated.",
      };

      // ================================================
      // STEP 4: GEMINI AI
      // Gemini failure must not stop local briefing
      // ================================================

      try {
        const result = await analyzeWithAI(aiContext);

        if (result) {
          aiResult = result;
        }

        if (result?.status === "AI_ANALYSIS_COMPLETE") {
          aiBriefing = {
            ...aiBriefing,
            model: result.model,
            realAIAnalysis: result.analysis,
          };
        } else if (
          result?.status === "AI_ANALYSIS_UNAVAILABLE"
        ) {
          setAiNotice(
            result.message ||
            "Gemini is temporarily unavailable. The local AeroMind briefing is still available."
          );
        } else if (
          result?.status === "AI_NOT_CONFIGURED"
        ) {
          setAiNotice(
            result.message ||
            "Gemini API is not configured. The local briefing has been generated."
          );
        } else if (result?.message) {
          setAiNotice(result.message);
        }

      } catch (aiError) {
        console.error("Gemini API error:", aiError);

        aiResult = {
          status: "AI_ANALYSIS_UNAVAILABLE",
          message:
            aiError.message ||
            "Gemini AI service is temporarily unavailable.",
        };

        setAiNotice(
          "Gemini AI is currently unavailable. AeroMind generated the local software-based briefing instead."
        );
      }

      // ================================================
      // STEP 5: FINAL BRIEFING
      // ================================================

      const finalBriefing = {
        ...generatedBriefing,
        aiContext,
        aiBriefing,
        aiResult,
      };

      // ================================================
      // STEP 6: UPDATE DASHBOARD
      // Do this before attempting database save
      // ================================================

      setBriefing(finalBriefing);
      setBriefingGenerated(true);

      // ================================================
      // STEP 7: SAVE BRIEFING
      // Saving failure must not erase the briefing
      // ================================================

      try {
        await saveBriefing(finalBriefing);

        setHistoryRefreshKey((value) => value + 1);

      } catch (saveError) {
        console.error("Save briefing error:", saveError);

        setAiNotice((previous) =>
          [
            previous,
            "Briefing generated successfully, but it could not be saved to briefing history.",
          ]
            .filter(Boolean)
            .join(" ")
        );
      }

      // Briefing is available even if Gemini or saving fails

    } catch (error) {
      console.error("Briefing generation error:", error);

      setAiError(
        error.message ||
        "Unable to generate the AeroMind pre-flight briefing."
      );

    } finally {
      setAiLoading(false);
    }
  };


  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);

    if (loggedInUser) {
      localStorage.setItem(
        "aeromind_user",
        JSON.stringify(loggedInUser)
      );
    }
  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("aeromind_token");
    localStorage.removeItem("aeromind_user");

    setUser(null);
    setBriefing(null);
    setRisk(null);
  };


  // =====================================================
  // LOGIN SCREEN
  // =====================================================

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }


  // =====================================================
  // MAIN DASHBOARD
  // =====================================================

  return (
    <div className="app">

      <Header />

      {/* USER BAR */}

      <div className="user-bar">
        <div>
          <span>Logged in as</span>

          <strong>{user.name}</strong>

          <small>{user.email}</small>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>


      {/* FLIGHT SELECTOR */}

      <FlightSelector
        departure={departure}
        destination={destination}
        setDeparture={setDeparture}
        setDestination={setDestination}
        generateBriefing={generateBriefing}
        briefingGenerated={
          briefingGenerated || aiLoading
        }
      />


      {/* DATA LOADING STATUS */}

      {aviationDataLoading && (
        <div className="card">
          <p className="description">
            Loading live aviation information for {departure} and {destination}...
          </p>
        </div>
      )}


      {/* AI ERROR */}

      {aiError && (
        <div className="card">
          <div className="card-header">
            <h2>Briefing Generation Error</h2>
            <span>ERROR</span>
          </div>

          <p className="description">
            {aiError}
          </p>
        </div>
      )}


      {/* AI NOTICE */}

      {aiNotice && (
        <div className="card">
          <div className="card-header">
            <h2>AI Analysis Notice</h2>
            <span>NOTICE</span>
          </div>

          <p className="description">
            {aiNotice}
          </p>
        </div>
      )}


      {/* ROUTE VALIDATION */}

      {!selectedFlight ? (

        <div className="card">
          <div className="card-header">
            <h2>Route Unavailable</h2>
            <span>ROUTE</span>
          </div>

          <p className="description">
            Please select two different airports from the available AeroMind airport database.
          </p>
        </div>

      ) : (

        <>

          {/* MAIN DASHBOARD */}

          <main className="dashboard-grid">

            <WeatherCard
              weather={selectedFlight.weather}
              metar={metar}
            />

            <DestinationWeatherCard
              metar={destinationMetar}
              airport={destination}
            />

            <TAFCard
              taf={taf}
              airport={departure}
            />

            <TAFCard
              taf={destinationTaf}
              airport={destination}
            />

            <RiskCard
              risk={risk}
            />

            <NotamCard
              notams={notams}
              loading={notamsLoading}
            />

            <RouteMap
              departure={selectedFlight.departure}
              destination={selectedFlight.destination}
              terrain={selectedFlight.terrain}
            />

            <RouteIntelligence
              departure={departure}
              destination={destination}
              departureMetar={metar}
              destinationMetar={destinationMetar}
              departureTaf={taf}
              destinationTaf={destinationTaf}
              risk={risk}
              alternate={selectedFlight.alternate}
            />

          </main>


          {/* LOWER DASHBOARD */}

          <section className="lower-grid">

            <AirportInfo
              departure={selectedFlight.departure}
            />

            <AlternateAirport
              alternate={selectedFlight.alternate}
            />

            <DecisionSummary
              briefing={briefing}
            />

           <AIAnalysis
  aiContext={briefing?.aiContext}
  aiResult={briefing?.aiResult}
/>
            <AIBriefing
              aiBriefing={briefing?.aiBriefing}
            />


            {/* PDF REPORT */}

            {briefing && (
              <section className="card pdf-report-card">

                <div className="card-header">
                  <div>
                    <h2>Pre-Flight Report</h2>

                    <p className="selector-subtitle">
                      Export the current operational briefing as a PDF report.
                    </p>
                  </div>

                  <span>REPORT</span>
                </div>

                <PDFReport
                  briefing={briefing}
                  departure={departure}
                  destination={destination}
                  metar={metar}
                  destinationMetar={destinationMetar}
                  taf={taf}
                  destinationTaf={destinationTaf}
                  risk={risk}
                  notams={notams}
                  selectedFlight={selectedFlight}
                />

              </section>
            )}


            {/* BRIEFING HISTORY */}

            <BriefingHistory
              refreshKey={historyRefreshKey}
            />

          </section>

        </>
      )}


      {/* SYSTEM STATUS */}

      <div className="system-status">

        {aiLoading
          ? `Generating AeroMind briefing for ${departure} → ${destination}...`

          : briefingGenerated
          ? `Pre-flight briefing generated for ${departure} → ${destination}`

          : aviationDataLoading
          ? "Retrieving aviation data..."

          : riskError
          ? `Risk data unavailable: ${riskError}`

          : `System ready · ${departure} → ${destination}`
        }

      </div>


      {/* SAFETY DISCLAIMER */}

      <div className="system-status">
        AeroMind AI is an operational decision-support prototype.
        It does not replace pilots, official aviation publications,
        ATC instructions, or required operational approvals.
      </div>

    </div>
  );
}

export default App;
