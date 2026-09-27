function formatDate(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "N/A";
  }

  let date;

  // Aviation weather APIs may provide
  // Unix timestamps in seconds.
  if (
    typeof value === "number"
  ) {
    const timestamp =
      value < 100000000000
        ? value * 1000
        : value;

    date = new Date(timestamp);
  } else if (
    typeof value === "string" &&
    /^\d+$/.test(value)
  ) {
    const numericValue =
      Number(value);

    const timestamp =
      numericValue < 100000000000
        ? numericValue * 1000
        : numericValue;

    date = new Date(timestamp);
  } else {
    date = new Date(value);
  }

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "N/A";
  }

  return date.toUTCString();
}

function getWind(period) {
  if (!period) {
    return "N/A";
  }

  const direction =
    period.wdir != null
      ? `${period.wdir}°`
      : "VRB";

  const speed =
    period.wspd != null
      ? `${period.wspd} kt`
      : "N/A";

  return `${direction} / ${speed}`;
}


function getVisibility(period) {
  if (
    period?.visib == null
  ) {
    return "N/A";
  }

  return `${period.visib} SM`;
}


function getWeather(period) {
  if (!period?.wxString) {
    return "No significant weather";
  }

  return period.wxString;
}


function getClouds(period) {
  if (
    !period?.clouds ||
    period.clouds.length === 0
  ) {
    return "No cloud information";
  }

  return period.clouds
    .map((cloud) => {
      const amount =
        cloud.coverage ||
        cloud.amount ||
        "N/A";

      const altitude =
        cloud.base != null
          ? `${cloud.base} ft`
          : "";

      return `${amount} ${altitude}`.trim();
    })
    .join(", ");
}


function ForecastPeriod({
  period,
  index,
}) {
  if (!period) {
    return null;
  }

  return (
    <div className="taf-period">

      <div className="taf-period-header">

        <strong>
          {index === 0
            ? "PREVAILING"
            : `FORECAST PERIOD ${index}`}
        </strong>

        <span>
          {formatDate(
            period.timeFrom
          )}{" "}
          →{" "}
          {formatDate(
            period.timeTo
          )}
        </span>

      </div>


      <div className="taf-data-grid">

        <div className="taf-data-item">
          <span>
            Wind
          </span>

          <strong>
            {getWind(period)}
          </strong>
        </div>


        <div className="taf-data-item">
          <span>
            Visibility
          </span>

          <strong>
            {getVisibility(
              period
            )}
          </strong>
        </div>


        <div className="taf-data-item">
          <span>
            Weather
          </span>

          <strong>
            {getWeather(
              period
            )}
          </strong>
        </div>


        <div className="taf-data-item">
          <span>
            Clouds
          </span>

          <strong>
            {getClouds(
              period
            )}
          </strong>
        </div>

      </div>

    </div>
  );
}


function TAFCard({
  taf,
  airport,
}) {
  return (
    <section className="card taf-card">

      <div className="card-header">

        <div>
          <h2>
            TAF Forecast
          </h2>

          <p className="selector-subtitle">
            Terminal Aerodrome Forecast
          </p>
        </div>

        <span>
          LIVE TAF
        </span>

      </div>


      {!taf ? (

        <div className="taf-unavailable">

          <strong>
            TAF unavailable
          </strong>

          <p>
            Forecast information is not
            currently available for{" "}
            {airport}.
          </p>

        </div>

      ) : (

        <>

          {/* ========================================
              AIRPORT
          ======================================== */}

          <div className="taf-airport">

            <span>
              Airport
            </span>

            <strong>
              {airport}
            </strong>

          </div>


          {/* ========================================
              VALIDITY
          ======================================== */}

          <div className="taf-validity">

            <div>
              <span>
                Valid From
              </span>

              <strong>
                {formatDate(
                  taf.validTimeFrom
                )}
              </strong>
            </div>


            <div>
              <span>
                Valid To
              </span>

              <strong>
                {formatDate(
                  taf.validTimeTo
                )}
              </strong>
            </div>

          </div>


          {/* ========================================
              FORECAST PERIODS
          ======================================== */}

          <div className="taf-periods">

            {taf.fcsts?.length > 0 ? (

              taf.fcsts.map(
                (period, index) => (

                  <ForecastPeriod
                    key={
                      period.timeFrom ||
                      index
                    }

                    period={
                      period
                    }

                    index={
                      index
                    }
                  />

                )
              )

            ) : (

              <div className="taf-unavailable">

                <strong>
                  No forecast periods
                </strong>

                <p>
                  The aviation weather service
                  did not provide detailed forecast
                  periods for this TAF.
                </p>

              </div>

            )}

          </div>


          {/* ========================================
              SOURCE
          ======================================== */}

          <div className="taf-source">

            TAF information is retrieved from
            the available aviation weather service
            and presented as source data for
            AeroMind decision support.

          </div>

        </>

      )}

    </section>
  );
}


export default TAFCard;