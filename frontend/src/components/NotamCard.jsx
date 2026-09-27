function getNotamClass(type) {
  if (type === "red") {
    return "critical";
  }

  if (type === "amber") {
    return "warning";
  }

  if (type === "green") {
    return "normal";
  }

  return "normal";
}


function getNotamLabel(type) {
  if (type === "red") {
    return "CRITICAL";
  }

  if (type === "amber") {
    return "REVIEW";
  }

  if (type === "green") {
    return "NORMAL";
  }

  return "NOTICE";
}


function NotamCard({
  notams,
  loading = false,
}) {

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <section className="card notam-card">

        <div className="card-header">

          <div>
            <h2>
              NOTAM Intelligence
            </h2>

            <p className="selector-subtitle">
              Operational notices for selected route
            </p>
          </div>

          <span>
            ROUTE NOTAMS
          </span>

        </div>


        <div className="loading-state">

          <div className="loading-dot"></div>

          <p>
            Loading operational notices...
          </p>

        </div>

      </section>
    );
  }


  // ========================================
  // NO DATA
  // ========================================

  if (
    !notams ||
    notams.length === 0
  ) {
    return (
      <section className="card notam-card">

        <div className="card-header">

          <div>
            <h2>
              NOTAM Intelligence
            </h2>

            <p className="selector-subtitle">
              Operational notices for selected route
            </p>
          </div>

          <span>
            ROUTE NOTAMS
          </span>

        </div>


        <div className="notam-empty">

          <div className="notam-empty-icon">
            ✓
          </div>

          <div>
            <strong>
              No NOTAM data available
            </strong>

            <p>
              No operational notices were returned
              for the selected route.
            </p>
          </div>

        </div>


        <div className="briefing-disclaimer">

          Absence of returned data does not confirm
          that no operational restrictions exist.
          Always verify authoritative NOTAM sources
          before flight operations.

        </div>

      </section>
    );
  }


  return (
    <section className="card notam-card">

      {/* ========================================
          HEADER
          ======================================== */}

      <div className="card-header">

        <div>
          <h2>
            NOTAM Intelligence
          </h2>

          <p className="selector-subtitle">
            Operational notices for selected route
          </p>
        </div>

        <span>
          DEMO DATA
        </span>

      </div>


      {/* ========================================
          SUMMARY
          ======================================== */}

      <div className="notam-summary">

        <div className="notam-count">

          <strong>
            {notams.length}
          </strong>

          <span>
  Returned Notice
  {notams.length === 1
    ? ""
    : "s"}
</span>

        </div>


        <div className="notam-status">

          <span className="notam-status-dot"></span>

          <span>
            Operational review required
          </span>

        </div>

      </div>


      {/* ========================================
          NOTAM LIST
          ======================================== */}

      <div className="notam-list">

        {notams.map(
          (notam, index) => {

            const notamClass =
              getNotamClass(
                notam.type
              );

            const notamLabel =
              getNotamLabel(
                notam.type
              );

            return (
              <div
                className={`notam-item notam-${notamClass}`}
                key={
                  notam.id ||
                  index
                }
              >

                <div className="notam-indicator">
                  <span></span>
                </div>


                <div className="notam-content">

                  <div className="notam-heading">

                    <strong className="notam-title">
                      {notam.title ||
                        "Operational Notice"}
                    </strong>

                    <span className="notam-severity">
                      {notamLabel}
                    </span>

                  </div>


                  {notam.airport && (
                    <div className="notam-location">

                      <strong>
                        {notam.airport}
                      </strong>

                      {notam.location && (
                        <span>
                          {" · "}
                          {notam.location}
                        </span>
                      )}

                    </div>
                  )}


                  <p>
                    {notam.description ||
                      notam.message ||
                      "No description available."}
                  </p>


                  {notam.id && (
                    <small className="notam-id">
                      NOTAM {notam.id}
                    </small>
                  )}

                </div>

              </div>
            );
          }
        )}

      </div>


      {/* ========================================
          SOURCE
          ======================================== */}

      <div className="notam-source">

        <div>
          <span>
            Data Source
          </span>

          <strong>
            Demonstration NOTAM dataset
          </strong>
        </div>

        <div>
          <span>
            Status
          </span>

          <strong>
            Non-authoritative
          </strong>
        </div>

      </div>


      {/* ========================================
          DISCLAIMER
          ======================================== */}

      <div className="briefing-disclaimer">

        NOTAM information shown here is currently
        demonstration data. It must not be treated
        as an authoritative operational NOTAM source.

      </div>

    </section>
  );
}


export default NotamCard;