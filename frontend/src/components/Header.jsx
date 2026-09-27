function Header() {
  return (
    <header className="header">

      {/* AVIATION DECORATION */}
      <div className="header-flight-path" aria-hidden="true">
        <div className="flight-path-line"></div>

        <div className="header-aircraft">
          <svg
            viewBox="0 0 64 64"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 5
                 C34 5 35 7 35 10
                 L35 27
                 L55 35
                 C57 36 57 39 54 40
                 L35 38
                 L35 52
                 L42 57
                 L42 60
                 L32 57
                 L22 60
                 L22 57
                 L29 52
                 L29 38
                 L10 40
                 C7 39 7 36 9 35
                 L29 27
                 L29 10
                 C29 7 30 5 32 5Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <span className="flight-path-dot dot-one"></span>
        <span className="flight-path-dot dot-two"></span>
        <span className="flight-path-dot dot-three"></span>
      </div>


      {/* BRAND */}
      <div className="header-brand">

        <div className="header-mark">
          <span className="header-mark-line"></span>
          <span className="header-mark-cross"></span>
          <span>AM</span>
        </div>

        <div className="header-brand-text">

          <div className="header-title-row">
            <h1>AeroMind</h1>
            <span className="ai-badge">AI</span>
          </div>

          <p className="header-subtitle">
            Aviation Operational Decision Support System
          </p>

          <p className="header-description">
            Intelligent pre-flight risk assessment &amp; operational decision support
          </p>

        </div>

      </div>


      {/* SYSTEM STATUS */}
      <div className="header-status">

        <div className="header-live-status">

          <span className="live-indicator">
            <span className="live-dot"></span>
            LIVE SYSTEM
          </span>

          <span className="weather-source">
            METAR · TAF
          </span>

        </div>


        <div className="header-status-row">

          <div className="status-chip">
            <span className="status-chip-dot"></span>
            Aviation Data
          </div>

          <div className="status-chip">
            <span className="status-chip-dot"></span>
            Risk Engine
          </div>

          <div className="status-chip">
            <span className="status-chip-dot"></span>
            AI Ready
          </div>

        </div>

      </div>


      {/* OPERATIONS STRIP */}
      <div className="aviation-ops-strip">

        <span>
          <b>OPS</b>
          FLIGHT ANALYSIS
        </span>

        <i></i>

        <span>
          <b>WX</b>
          WEATHER MONITORING
        </span>

        <i></i>

        <span>
          <b>RISK</b>
          OPERATIONAL ASSESSMENT
        </span>

        <i></i>

        <span>
          <b>AI</b>
          DECISION SUPPORT
        </span>

      </div>

    </header>
  );
}

export default Header;