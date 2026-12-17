
const {
  GoogleGenAI,
} = require("@google/genai");

const {
  GEMINI_API_KEY,
  GEMINI_MODEL,
} = require("../config/config");

let client = null;

if (GEMINI_API_KEY) {
  client = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
  });
}

// Retry configuration
const MAX_RETRIES = 3;

const RETRY_DELAYS = [
  2000,
  5000,
  10000,
];

// Wait helper
function delay(ms) {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

// Identify temporary API errors
function isTemporaryError(error) {
  const status = Number(
    error.status ||
    error.code ||
    error.error?.code
  );

  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
}

// Gemini AI analysis
async function generateAIAnalysis(context) {

  if (!context) {
    throw new Error(
      "AI context is required."
    );
  }

  if (!GEMINI_API_KEY || !client) {
    return {
      status: "AI_NOT_CONFIGURED",
      message:
        "Gemini API key is not configured. AeroMind is returning the structured aviation context for now.",
      context,
    };
  }

  const prompt = `
You are AeroMind AI, an aviation operational
decision-support assistant.

Analyze the supplied aviation data.

Your role is to:

- identify the most important operational concerns
- compare departure and destination conditions
- consider current METAR conditions
- consider TAF forecast conditions
- consider operational notices
- explain the operational impact
- assess route complexity
- summarize the situation clearly
- provide a cautious recommended action

IMPORTANT SAFETY RULES:

You are providing software-generated
decision support only.

Do not issue flight clearance.

Do not issue dispatch authorization.

Do not claim that a flight is safe or unsafe.

Do not invent missing aviation data.

Do not override authoritative aviation
information.

Clearly distinguish supplied data from
your interpretation.

Keep the response concise, professional,
and suitable for a pre-flight operational
briefing.

Aviation context:

${JSON.stringify(context, null, 2)}
`;

  // Retry Gemini API if temporary failure occurs
  for (
    let attempt = 0;
    attempt <= MAX_RETRIES;
    attempt++
  ) {

    try {

      console.log(
        `AeroMind AI: Gemini request attempt ${attempt + 1}`
      );

      const response =
        await client.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
        });

      return {
        status: "AI_ANALYSIS_COMPLETE",

        model: GEMINI_MODEL,

        analysis: response.text,
      };

    } catch (error) {

      console.error(
        "Gemini API Error:",
        error.message
      );

      const temporary =
        isTemporaryError(error);

      // Stop if the error is not temporary
      if (!temporary) {
        break;
      }

      // Stop after maximum retry attempts
      if (attempt === MAX_RETRIES) {
        break;
      }

      const waitTime =
        RETRY_DELAYS[attempt];

      console.log(
        `Gemini temporarily unavailable. Retrying in ${waitTime / 1000} seconds...`
      );

      await delay(waitTime);
    }
  }

  // Graceful fallback
  return {
    status: "AI_ANALYSIS_UNAVAILABLE",

    model: GEMINI_MODEL,

    message:
      "AI analysis is temporarily unavailable because the Gemini service could not process the request. Please try again later.",

    context,
  };
}

module.exports = {
  generateAIAnalysis,
};
