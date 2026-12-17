
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const {
  PORT,
  AVIATION_WEATHER_BASE_URL,
} = require("./config/config");

const {
  fetchMetar,
  fetchTaf,
} = require("./services/aviationWeatherService");

const {
  calculateRouteRisk,
} = require("./services/riskService");

const {
  fetchNotams,
} = require("./services/notamService");

const {
  generateAIAnalysis,
} = require("./services/aiService");

const {
  saveBriefing,
  getBriefings,
  getBriefingById,
} = require("./services/briefingService");

const {
  registerUser,
  loginUser,
} = require("./services/authService");

const authenticateToken =
  require("./middleware/authMiddleware");

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json({ limit: "2mb" }));


// =====================================================
// HELPER FUNCTIONS
// =====================================================

function validateICAO(icao) {
  return /^[A-Z]{4}$/.test(
    String(icao).toUpperCase()
  );
}

function normalizeICAO(icao) {
  return String(icao).trim().toUpperCase();
}


// =====================================================
// BASIC ROUTES
// =====================================================

app.get("/", (req, res) => {
  res.json({
    message: "AeroMind Backend is running",
    status: "online",
  });
});


app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "AeroMind Backend",
    timestamp: new Date().toISOString(),
  });
});


// =====================================================
// AUTHENTICATION - REGISTER
// =====================================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Name, email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters.",
      });
    }

    const user = registerUser(
      name,
      email,
      password
    );

    return res.status(201).json({
      status: "REGISTRATION_SUCCESS",
      user,
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(400).json({
      error:
        error.message ||
        "Unable to register user.",
    });
  }
});


// =====================================================
// AUTHENTICATION - LOGIN
// =====================================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required.",
      });
    }

    const result = loginUser(
      email,
      password
    );

    return res.json({
      status: "LOGIN_SUCCESS",
      token: result.token,
      user: result.user,
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(401).json({
      error:
        error.message ||
        "Unable to login.",
    });
  }
});


// =====================================================
// WEATHER - METAR
// =====================================================

app.get("/api/weather/:icao", async (req, res) => {
  try {
    const icao = normalizeICAO(
      req.params.icao
    );

    if (!validateICAO(icao)) {
      return res.status(400).json({
        error: "Invalid ICAO airport code",
        message:
          "ICAO airport codes must contain exactly 4 letters.",
      });
    }

    const data = await fetchMetar(icao);

    return res.json(data);

  } catch (error) {
    console.error("METAR API error:", error);

    return res.status(500).json({
      error: "Unable to fetch aviation weather data",
      message: error.message,
    });
  }
});


// =====================================================
// WEATHER - TAF
// =====================================================

app.get("/api/taf/:icao", async (req, res) => {
  try {
    const icao = normalizeICAO(
      req.params.icao
    );

    if (!validateICAO(icao)) {
      return res.status(400).json({
        error: "Invalid ICAO airport code",
        message:
          "ICAO airport codes must contain exactly 4 letters.",
      });
    }

    const data = await fetchTaf(icao);

    return res.json(data);

  } catch (error) {
    console.error("TAF API error:", error);

    return res.status(500).json({
      error: "Unable to fetch TAF data",
      message: error.message,
    });
  }
});


// =====================================================
// OPERATIONAL RISK
// =====================================================

app.get(
  "/api/risk/:departure/:destination",
  async (req, res) => {
    try {
      const departure = normalizeICAO(
        req.params.departure
      );

      const destination = normalizeICAO(
        req.params.destination
      );

      if (!validateICAO(departure)) {
        return res.status(400).json({
          error: "Invalid departure ICAO code",
        });
      }

      if (!validateICAO(destination)) {
        return res.status(400).json({
          error: "Invalid destination ICAO code",
        });
      }

      if (departure === destination) {
        return res.status(400).json({
          error:
            "Departure and destination airports cannot be the same.",
        });
      }

      const risk = await calculateRouteRisk(
        departure,
        destination
      );

      return res.json(risk);

    } catch (error) {
      console.error("Risk API error:", error);

      return res.status(500).json({
        error: "Unable to calculate operational risk.",
        message: error.message,
      });
    }
  }
);


// =====================================================
// NOTAMS
// =====================================================

app.get("/api/notams/:icao", async (req, res) => {
  try {
    const icao = normalizeICAO(
      req.params.icao
    );

    if (!validateICAO(icao)) {
      return res.status(400).json({
        error: "Invalid ICAO airport code",
        message:
          "ICAO airport codes must contain exactly 4 letters.",
      });
    }

    const result = await fetchNotams(icao);

    return res.json(result);

  } catch (error) {
    console.error("NOTAM API error:", error);

    return res.status(500).json({
      error: "Unable to fetch NOTAM data.",
      message: error.message,
    });
  }
});


// =====================================================
// GEMINI AI ANALYSIS
// =====================================================

app.post(
  "/api/ai/analyze",
  async (req, res) => {
    try {

      console.log(
        "AeroMind AI analysis request received."
      );

      const context = req.body?.context;

      // Validate request
      if (
        !context ||
        typeof context !== "object" ||
        Array.isArray(context)
      ) {
        return res.status(400).json({
          status: "INVALID_AI_CONTEXT",
          error: "Valid AI context is required.",
        });
      }

      // Generate AI analysis
      const result = await generateAIAnalysis(
        context
      );

      // Gemini temporarily unavailable
      if (
        result.status === "AI_ANALYSIS_UNAVAILABLE"
      ) {
        console.warn(
          "Gemini AI is temporarily unavailable."
        );

        return res.status(503).json(result);
      }

      // Gemini API key not configured
      if (
        result.status === "AI_NOT_CONFIGURED"
      ) {
        console.warn(
          "Gemini API key is not configured."
        );

        return res.status(200).json(result);
      }

      // Successful analysis
      if (
        result.status === "AI_ANALYSIS_COMPLETE"
      ) {
        console.log(
          "AeroMind AI analysis completed successfully."
        );

        return res.status(200).json(result);
      }

      // Unexpected response
      console.error(
        "Unexpected AI response status:",
        result.status
      );

      return res.status(502).json({
        status: "AI_ANALYSIS_ERROR",
        error:
          "Unexpected response received from AI service.",
      });

    } catch (error) {

      console.error(
        "AI analysis error:",
        error.message
      );

      return res.status(500).json({
        status: "AI_ANALYSIS_ERROR",
        error: "Unable to generate AI analysis.",
        message: error.message,
      });
    }
  }
);


// =====================================================
// SAVE BRIEFING
// AUTHENTICATED USER ONLY
// =====================================================

app.post(
  "/api/briefings",
  authenticateToken,
  async (req, res) => {
    try {
      const briefing = req.body?.briefing;

      if (!briefing) {
        return res.status(400).json({
          error: "Briefing data is required.",
        });
      }

      const savedBriefing = saveBriefing(
        req.user.userId,
        briefing
      );

      return res.status(201).json({
        status: "BRIEFING_SAVED",
        briefing: savedBriefing,
      });

    } catch (error) {
      console.error("Save briefing error:", error);

      return res.status(500).json({
        error: "Unable to save briefing.",
        message: error.message,
      });
    }
  }
);


// =====================================================
// GET USER BRIEFINGS
// AUTHENTICATED USER ONLY
// =====================================================

app.get(
  "/api/briefings",
  authenticateToken,
  (req, res) => {
    try {
      const briefings = getBriefings(
        req.user.userId
      );

      return res.json({
        status: "BRIEFINGS_RETRIEVED",
        count: briefings.length,
        briefings,
      });

    } catch (error) {
      console.error("Get briefings error:", error);

      return res.status(500).json({
        error: "Unable to retrieve briefings.",
        message: error.message,
      });
    }
  }
);


// =====================================================
// GET ONE USER BRIEFING
// AUTHENTICATED USER ONLY
// =====================================================

app.get(
  "/api/briefings/:id",
  authenticateToken,
  (req, res) => {
    try {
      const id = Number(req.params.id);

      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {
        return res.status(400).json({
          error: "Invalid briefing ID.",
        });
      }

      const briefing = getBriefingById(
        req.user.userId,
        id
      );

      if (!briefing) {
        return res.status(404).json({
          error: "Briefing not found.",
        });
      }

      return res.json({
        status: "BRIEFING_RETRIEVED",
        briefing,
      });

    } catch (error) {
      console.error("Get briefing error:", error);

      return res.status(500).json({
        error: "Unable to retrieve briefing.",
        message: error.message,
      });
    }
  }
);


// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
  res.status(404).json({
    error: "API endpoint not found",
    path: req.originalUrl,
  });
});


// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(
  (error, req, res, next) => {
    console.error(
      "Unhandled server error:",
      error
    );

    if (res.headersSent) {
      return next(error);
    }

    return res.status(500).json({
      error: "Internal server error",
    });
  }
);


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {

  console.log(
    `AeroMind backend running on port ${PORT}`
  );

  console.log(
    `Aviation Weather API: ${AVIATION_WEATHER_BASE_URL}`
  );

  console.log(
    "AI analysis endpoint: /api/ai/analyze"
  );

});
