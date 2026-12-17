function calculateWeatherRisk({
  departureMetar,
  destinationMetar,
  departureTaf,
  destinationTaf,
}) {

  const departureAvailable = Boolean(
    departureMetar || departureTaf
  );

  const destinationAvailable = Boolean(
    destinationMetar || destinationTaf
  );

  if (!departureAvailable || !destinationAvailable) {
    return {
      status: "INSUFFICIENT_DATA",
      score: null,
      level: "DATA UNAVAILABLE",
      assessment:
        "Weather data is insufficient to calculate route risk.",
      factors: [],
      categories: [],
      factorCount: 0,
      engine: "AeroMind Weather Risk Engine",
      version: "2.2",
    };
  }

  let score = 0;

  const factors = [];

  // =====================================================
  // ADD RISK
  // =====================================================

  const addRisk = (
    points,
    message,
    category
  ) => {
    score += points;

    factors.push({
      points,
      message,
      category:
        category || "WEATHER",
    });
  };


  // =====================================================
  // VISIBILITY
  // =====================================================

  const checkVisibility = (
    metar,
    airport
  ) => {
    if (
      !metar ||
      metar.visib == null
    ) {
      return;
    }

    const visibility =
      Number(metar.visib);

    if (
      Number.isNaN(visibility)
    ) {
      return;
    }

    if (visibility < 1) {
      addRisk(
        25,
        `${airport} visibility is below 1 SM`,
        "VISIBILITY"
      );
    } else if (
      visibility < 3
    ) {
      addRisk(
        15,
        `${airport} visibility is below 3 SM`,
        "VISIBILITY"
      );
    } else if (
      visibility < 5
    ) {
      addRisk(
        5,
        `${airport} visibility is below 5 SM`,
        "VISIBILITY"
      );
    }
  };


  checkVisibility(
    departureMetar,
    "Departure"
  );

  checkVisibility(
    destinationMetar,
    "Destination"
  );


  // =====================================================
  // WIND
  // =====================================================

  const checkWind = (
    metar,
    airport
  ) => {
    if (
      !metar ||
      metar.wspd == null
    ) {
      return;
    }

    const windSpeed =
      Number(metar.wspd);

    if (
      Number.isNaN(windSpeed)
    ) {
      return;
    }

    if (
      windSpeed > 25
    ) {
      addRisk(
        15,
        `${airport} wind speed is above 25 kt`,
        "WIND"
      );
    } else if (
      windSpeed > 15
    ) {
      addRisk(
        8,
        `${airport} wind speed is above 15 kt`,
        "WIND"
      );
    }
  };


  checkWind(
    departureMetar,
    "Departure"
  );

  checkWind(
    destinationMetar,
    "Destination"
  );


  // =====================================================
  // CEILING
  // =====================================================

  const checkClouds = (
    metar,
    airport
  ) => {
    if (
      !metar?.clouds?.length
    ) {
      return;
    }

    const lowCeilings =
      metar.clouds.filter(
        (cloud) =>
          (
            cloud.cover ===
              "BKN" ||
            cloud.cover ===
              "OVC"
          ) &&
          cloud.base != null &&
          !Number.isNaN(
            Number(cloud.base)
          ) &&
          Number(cloud.base) <
            3000
      );

    if (
      !lowCeilings.length
    ) {
      return;
    }

    const lowestCeiling =
      Math.min(
        ...lowCeilings.map(
          (cloud) =>
            Number(cloud.base)
        )
      );

    if (
      lowestCeiling < 1000
    ) {
      addRisk(
        20,
        `${airport} ceiling is below 1000 ft`,
        "CEILING"
      );
    } else {
      addRisk(
        10,
        `${airport} ceiling is below 3000 ft`,
        "CEILING"
      );
    }
  };


  checkClouds(
    departureMetar,
    "Departure"
  );

  checkClouds(
    destinationMetar,
    "Destination"
  );


  // =====================================================
  // CURRENT WEATHER
  // =====================================================

  const checkWeather = (
    metar,
    airport
  ) => {
    if (
      !metar?.wxString
    ) {
      return;
    }

    const weather =
      String(
        metar.wxString
      ).toUpperCase();


    // ---------------------------------------------
    // SIGNIFICANT WEATHER
    // ---------------------------------------------

    if (
      weather.includes("TS") ||
      weather.includes("FZ")
    ) {
      addRisk(
        20,
        `${airport} reports significant weather: ${weather}`,
        "WEATHER"
      );

      return;
    }


    // ---------------------------------------------
    // REDUCED WEATHER
    // ---------------------------------------------

    if (
      weather.includes("RA") ||
      weather.includes("FG") ||
      weather.includes("BR") ||
      weather.includes("HZ")
    ) {
      addRisk(
        5,
        `${airport} reports reduced-weather conditions: ${weather}`,
        "WEATHER"
      );
    }
  };


  checkWeather(
    departureMetar,
    "Departure"
  );

  checkWeather(
    destinationMetar,
    "Destination"
  );


  // =====================================================
  // TAF FORECAST
  // =====================================================

  const checkTaf = (
    taf,
    airport
  ) => {
    if (
      !taf?.fcsts?.length
    ) {
      return;
    }

    let lowestVisibility =
      null;

    let significantWeather =
      null;

    let reducedWeather =
      null;


    taf.fcsts.forEach(
      (forecast) => {

        // ---------------------------------------------
        // VISIBILITY
        // ---------------------------------------------

        if (
          forecast.visib != null
        ) {
          const visibility =
            Number(
              forecast.visib
            );

          if (
            !Number.isNaN(
              visibility
            ) &&
            (
              lowestVisibility ===
                null ||
              visibility <
                lowestVisibility
            )
          ) {
            lowestVisibility =
              visibility;
          }
        }


        // ---------------------------------------------
        // WEATHER
        // ---------------------------------------------

        if (
          forecast.wxString
        ) {
          const weather =
            String(
              forecast.wxString
            ).toUpperCase();


          if (
            weather.includes(
              "TS"
            ) ||
            weather.includes(
              "FZ"
            )
          ) {
            significantWeather =
              weather;
          } else if (
            !significantWeather &&
            (
              weather.includes(
                "RA"
              ) ||
              weather.includes(
                "FG"
              ) ||
              weather.includes(
                "BR"
              ) ||
              weather.includes(
                "HZ"
              )
            )
          ) {
            reducedWeather =
              weather;
          }
        }
      }
    );


    // ---------------------------------------------
    // LOWEST FORECAST VISIBILITY
    // ---------------------------------------------

    if (
      lowestVisibility !==
      null
    ) {
      if (
        lowestVisibility < 1
      ) {
        addRisk(
          15,
          `${airport} TAF forecasts visibility below 1 SM`,
          "TAF VISIBILITY"
        );
      } else if (
        lowestVisibility < 3
      ) {
        addRisk(
          10,
          `${airport} TAF forecasts visibility below 3 SM`,
          "TAF VISIBILITY"
        );
      } else if (
        lowestVisibility < 5
      ) {
        addRisk(
          5,
          `${airport} TAF forecasts visibility below 5 SM`,
          "TAF VISIBILITY"
        );
      }
    }


    // ---------------------------------------------
    // FORECAST WEATHER
    // ---------------------------------------------

    if (
      significantWeather
    ) {
      addRisk(
        15,
        `${airport} TAF forecasts significant weather: ${significantWeather}`,
        "TAF WEATHER"
      );
    } else if (
      reducedWeather
    ) {
      addRisk(
        5,
        `${airport} TAF forecasts reduced-weather conditions: ${reducedWeather}`,
        "TAF WEATHER"
      );
    }
  };


  checkTaf(
    departureTaf,
    "Departure"
  );

  checkTaf(
    destinationTaf,
    "Destination"
  );


  // =====================================================
  // FINAL SCORE
  // =====================================================

  score = Math.min(
    Math.round(score),
    100
  );


  // =====================================================
  // RISK LEVEL
  // =====================================================

  let level;

  if (
    score <= 25
  ) {
    level =
      "LOW RISK";
  } else if (
    score <= 50
  ) {
    level =
      "PROCEED WITH CAUTION";
  } else if (
    score <= 75
  ) {
    level =
      "HIGH RISK";
  } else {
    level =
      "CRITICAL";
  }


  // =====================================================
  // ASSESSMENT
  // =====================================================

  let assessment;

  if (
    level ===
    "LOW RISK"
  ) {
    assessment =
      "Current weather and forecast conditions appear generally favorable based on the AeroMind software assessment.";
  } else if (
    level ===
    "PROCEED WITH CAUTION"
  ) {
    assessment =
      "Some weather-related operational concerns are present. Conditions should be monitored before departure.";
  } else if (
    level ===
    "HIGH RISK"
  ) {
    assessment =
      "Multiple weather-related concerns are identified. Detailed review and reassessment are recommended before departure.";
  } else {
    assessment =
      "Significant weather-related concerns are identified by the AeroMind software risk assessment. Conditions require careful reassessment before departure.";
  }


  // =====================================================
  // RISK SUMMARY
  // =====================================================

  const categories = [
    ...new Set(
      factors.map(
        (factor) =>
          factor.category
      )
    ),
  ];


  return {
    score,

    level,

    assessment,

    factors,

    categories,

    factorCount:
      factors.length,

    engine:
      "AeroMind Weather Risk Engine",

    version:
      "2.1",
  };
}


module.exports = {
  calculateWeatherRisk,
};