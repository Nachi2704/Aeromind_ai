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

async function generateAIAnalysis(context) {
  if (!context) {
    throw new Error(
      "AI context is required."
    );
  }

  if (!GEMINI_API_KEY) {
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

${JSON.stringify(
  context,
  null,
  2
)}
`;

  const response =
    await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });

  return {
    status:
      "AI_ANALYSIS_COMPLETE",

    model:
      GEMINI_MODEL,

    analysis:
      response.text,
  };
}

module.exports = {
  generateAIAnalysis,
};