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

import {
  buildFlightRoute,
} from "./data/flightData";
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
    const savedUser =
      localStorage.getItem("aeromind_user");

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });


  // =====================================================
  // ROUTE SELECTION
  // =====================================================

  const [departure, setDeparture] =
    useState("VABB");

  const [destination, setDestination] =
    useState("VIDP");


  // =====================================================
  // UI STATE
  // =====================================================

  const [briefingGenerated, setBriefingGenerated] =
    useState(false);

  const [aiLoading, setAiLoading] =
    useState(false);

  const [aiError, setAiError] =
    useState(null);


  // =====================================================
  // LIVE AVIATION DATA
  // =====================================================

  const [metar, setMetar] =
    useState(null);

  const [destinationMetar, setDestinationMetar] =
    useState(null);

  const [taf, setTaf] =
    useState(undefined);

  const [destinationTaf, setDestinationTaf] =
    useState(undefined);

  const [risk, setRisk] =
    useState(null);

  const [notams, setNotams] =
    useState([]);

  const [notamsLoading, setNotamsLoading] =
    useState(true);


  // =====================================================
  // BRIEFING / HISTORY
  // =====================================================

  const [briefing, setBriefing] =
    useState(null);

  const [historyRefreshKey, setHistoryRefreshKey] =
    useState(0);


  // =====================================================
  // DYNAMIC ROUTE
  // =====================================================

  const selectedFlight =
  buildFlightRoute(
    departure,
    destination
  );


  // =====================================================
  // LOAD AVIATION DATA
  // =====================================================

  useEffect(() => {
    if (!user) {
      return;
    }

    const fetchAviationData =
      async () => {

        setMetar(null);
        setDestinationMetar(null);

        setTaf(undefined);
        setDestinationTaf(undefined);

        setRisk(null);

        setNotams([]);
        setNotamsLoading(true);

        setBriefing(null);
        setBriefingGenerated(false);

        setAiError(null);


        // ================================================
        // DEPARTURE METAR
        // ================================================

        try {
          const data =
            await getMetar(
              departure
            );

          setMetar(
            data?.[0] ?? null
          );
        } catch (error) {
          console.error(
            "Departure METAR error:",
            error
          );

          setMetar(null);
        }


        // ================================================
        // DESTINATION METAR
        // ================================================

        try {
          const data =
            await getMetar(
              destination
            );

          setDestinationMetar(
            data?.[0] ?? null
          );
        } catch (error) {
          console.error(
            "Destination METAR error:",
            error
          );

          setDestinationMetar(null);
        }


        // ================================================
        // DEPARTURE TAF
        // ================================================

        try {
          const data =
            await getTaf(
              departure
            );

          setTaf(
            data?.[0] ?? null
          );
        } catch (error) {
          console.error(
            "Departure TAF error:",
            error
          );

          setTaf(null);
        }


        // ================================================
        // DESTINATION TAF
        // ================================================

        try {
          const data =
            await getTaf(
              destination
            );

          setDestinationTaf(
            data?.[0] ?? null
          );
        } catch (error) {
          console.error(
            "Destination TAF error:",
            error
          );

          setDestinationTaf(null);
        }


        // ================================================
        // ROUTE RISK
        // ================================================

        try {
          const data =
            await getRisk(
              departure,
              destination
            );

          setRisk(data);
        } catch (error) {
          console.error(
            "Risk API error:",
            error
          );

          setRisk(null);
        }


        // ================================================
        // NOTAMS
        // ================================================

        try {
          const [
            departureData,
            destinationData,
          ] = await Promise.all([
            getNotams(departure),
            getNotams(destination),
          ]);


          const departureNotams =
            (
              departureData?.notams ||
              []
            ).map((notam) => ({
              ...notam,
              airport: departure,
              location: "Departure",
            }));


          const destinationNotams =
            (
              destinationData?.notams ||
              []
            ).map((notam) => ({
              ...notam,
              airport: destination,
              location: "Destination",
            }));


          setNotams([
            ...departureNotams,
            ...destinationNotams,
          ]);

        } catch (error) {
          console.error(
            "NOTAM API error:",
            error
          );

          setNotams([]);

        } finally {
          setNotamsLoading(false);
        }
      };


    fetchAviationData();

  }, [
    user,
    departure,
    destination,
  ]);


  // =====================================================
  // GENERATE AI BRIEFING
  // =====================================================

  const generateBriefing = async () => {

    if (
      !risk ||
      !selectedFlight
    ) {
      setAiError(
        "Route or aviation risk data is not available yet."
      );

      return;
    }


    setAiLoading(true);
    setAiError(null);


    try {

      // ================================================
      // SOFTWARE DECISION ENGINE
      // ================================================

      const generatedBriefing =
        generateDecisionBriefing({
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
      // AI CONTEXT
      // ================================================

      const aiContext =
        buildAIContext({
          departure,
          destination,
          departureMetar: metar,
          destinationMetar,
          departureTaf: taf,
          destinationTaf,
          risk,
          notams,
          alternate:
            selectedFlight.alternate,
        });


      // ================================================
      // GEMINI AI
      // ================================================

      const aiResult =
        await analyzeWithAI(
          aiContext
        );


      // ================================================
      // LOCAL AI BRIEFING STRUCTURE
      // ================================================

      let aiBriefing =
        generateAIBriefing(
          aiContext
        );


      // ================================================
      // MERGE REAL GEMINI RESPONSE
      // ================================================

      if (
        aiResult?.status ===
        "AI_ANALYSIS_COMPLETE"
      ) {
        aiBriefing = {
          ...aiBriefing,

          model:
            aiResult.model,

          realAIAnalysis:
            aiResult.analysis,
        };
      }


      // ================================================
      // FINAL BRIEFING
      // ================================================

      const finalBriefing = {
        ...generatedBriefing,

        aiContext,

        aiBriefing,

        aiResult,
      };


      // ================================================
      // SAVE TO DATABASE
      // ================================================

      await saveBriefing(
        finalBriefing
      );


      // ================================================
      // UPDATE UI
      // ================================================

      setBriefing(
        finalBriefing
      );

      setBriefingGenerated(
        true
      );

      setHistoryRefreshKey(
        (value) => value + 1
      );

    } catch (error) {

      console.error(
        "AI briefing error:",
        error
      );

      setAiError(
        error.message ||
        "Unable to generate AI analysis."
      );

    } finally {

      setAiLoading(false);

      setTimeout(() => {
        setBriefingGenerated(
          false
        );
      }, 2500);
    }
  };


  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = (
    loggedInUser
  ) => {
    setUser(
      loggedInUser
    );
  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {

    localStorage.removeItem(
      "aeromind_token"
    );

    localStorage.removeItem(
      "aeromind_user"
    );

    setUser(null);
  };


  // =====================================================
  // LOGIN SCREEN
  // =====================================================

  if (!user) {
    return (
      <Login
        onLogin={
          handleLogin
        }
      />
    );
  }


  // =====================================================
  // MAIN DASHBOARD
  // =====================================================

  return (
    <div className="app">

      <Header />


      {/* ==============================================
          USER BAR
      ============================================== */}

      <div className="user-bar">

        <div>

          <span>
            Logged in as
          </span>

          <strong>
            {user.name}
          </strong>

          <small>
            {user.email}
          </small>

        </div>


        <button
          type="button"
          className="logout-button"
          onClick={
            handleLogout
          }
        >
          Logout
        </button>

      </div>


      {/* ==============================================
          FLIGHT SELECTOR
      ============================================== */}

      <FlightSelector
        departure={
          departure
        }

        destination={
          destination
        }

        setDeparture={
          setDeparture
        }

        setDestination={
          setDestination
        }

        generateBriefing={
          generateBriefing
        }

        briefingGenerated={
          briefingGenerated ||
          aiLoading
        }
      />


      {/* ==============================================
          AI ERROR
      ============================================== */}

      {aiError && (
        <div className="card">

          <div className="card-header">

            <h2>
              AI Analysis Error
            </h2>

            <span>
              ERROR
            </span>

          </div>

          <p className="description">
            {aiError}
          </p>

        </div>
      )}


      {/* ==============================================
          ROUTE VALIDATION
      ============================================== */}

      {!selectedFlight ? (

        <div className="card">

          <div className="card-header">

            <h2>
              Route Unavailable
            </h2>

            <span>
              ROUTE
            </span>

          </div>

          <p className="description">
            Please select two different airports
            from the available AeroMind airport database.
          </p>

        </div>

      ) : (

        <>

          {/* ==========================================
              MAIN DASHBOARD
          ========================================== */}

          <main className="dashboard-grid">


            {/* ========================================
                DEPARTURE WEATHER
            ======================================== */}

            <WeatherCard
              weather={
                selectedFlight.weather
              }

              metar={
                metar
              }
            />


            {/* ========================================
                DESTINATION WEATHER
            ======================================== */}

            <DestinationWeatherCard
              metar={
                destinationMetar
              }

              airport={
                destination
              }
            />


            {/* ========================================
                DEPARTURE TAF
            ======================================== */}

            <TAFCard
              taf={
                taf
              }

              airport={
                departure
              }
            />


            {/* ========================================
                DESTINATION TAF
            ======================================== */}

            <TAFCard
              taf={
                destinationTaf
              }

              airport={
                destination
              }
            />


            {/* ========================================
                RISK
            ======================================== */}

            <RiskCard
              risk={
                risk
              }
            />


            {/* ========================================
                NOTAMS
            ======================================== */}

            <NotamCard
              notams={
                notams
              }

              loading={
                notamsLoading
              }
            />


            {/* ========================================
                ROUTE MAP
            ======================================== */}

            <RouteMap
              departure={
                selectedFlight.departure
              }

              destination={
                selectedFlight.destination
              }

              terrain={
                selectedFlight.terrain
              }
            />


            {/* ========================================
                ROUTE INTELLIGENCE
            ======================================== */}

            <RouteIntelligence
              departure={
                departure
              }

              destination={
                destination
              }

              departureMetar={
                metar
              }

              destinationMetar={
                destinationMetar
              }

              departureTaf={
                taf
              }

              destinationTaf={
                destinationTaf
              }

              risk={
                risk
              }

              alternate={
                selectedFlight.alternate
              }
            />

          </main>


          {/* ==========================================
              LOWER GRID
          ========================================== */}

          <section className="lower-grid">


            {/* ========================================
                AIRPORT INFORMATION
            ======================================== */}

            <AirportInfo
              departure={
                selectedFlight.departure
              }
            />


            {/* ========================================
                ALTERNATE AIRPORT
            ======================================== */}

            <AlternateAirport
              alternate={
                selectedFlight.alternate
              }
            />


            {/* ========================================
                SOFTWARE DECISION SUMMARY
            ======================================== */}

            <DecisionSummary
              briefing={
                briefing
              }
            />


            {/* ========================================
                AI ANALYSIS
            ======================================== */}

            <AIAnalysis
              aiContext={
                briefing?.aiContext
              }
            />


            {/* ========================================
                AI BRIEFING
            ======================================== */}

            <AIBriefing
              aiBriefing={
                briefing?.aiBriefing
              }
            />


            {/* ========================================
                PDF REPORT
            ======================================== */}

            {briefing && (

              <section className="card pdf-report-card">

                <div className="card-header">

                  <div>

                    <h2>
                      Pre-Flight Report
                    </h2>

                    <p className="selector-subtitle">
                      Export the current operational
                      briefing as a PDF report.
                    </p>

                  </div>

                  <span>
                    REPORT
                  </span>

                </div>


                <PDFReport
                  briefing={
                    briefing
                  }

                  departure={
                    departure
                  }

                  destination={
                    destination
                  }

                  metar={
                    metar
                  }

                  destinationMetar={
                    destinationMetar
                  }

                  taf={
                    taf
                  }

                  destinationTaf={
                    destinationTaf
                  }

                  risk={
                    risk
                  }

                  notams={
                    notams
                  }

                  selectedFlight={
                    selectedFlight
                  }
                />

              </section>

            )}


            {/* ========================================
                BRIEFING HISTORY
            ======================================== */}

            <BriefingHistory
              refreshKey={
                historyRefreshKey
              }
            />

          </section>

        </>

      )}


      {/* ==============================================
          SYSTEM STATUS
      ============================================== */}

      <div className="system-status">

        {aiLoading
          ? `Generating AI analysis for ${departure} → ${destination}...`

          : briefingGenerated
          ? `Pre-flight briefing generated for ${departure} → ${destination}`

          : `System ready · Live aviation data connected`
        }

      </div>

    </div>
  );
}


export default App;