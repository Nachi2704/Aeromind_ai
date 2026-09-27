const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";


// =====================================================
// AUTH TOKEN
// =====================================================

function getAuthHeaders() {
  const token =
    localStorage.getItem(
      "aeromind_token"
    );

  if (!token) {
    return {};
  }

  return {
    Authorization:
      `Bearer ${token}`,
  };
}


// =====================================================
// GENERIC REQUEST
// =====================================================

async function request(
  endpoint,
  options = {}
) {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,

      headers: {
        "Content-Type":
          "application/json",

        ...getAuthHeaders(),

        ...(options.headers || {}),
      },
    }
  );

  if (!response.ok) {
    let errorMessage =
      `API request failed: ${response.status}`;

    try {
      const errorData =
        await response.json();

      if (errorData?.message) {
        errorMessage =
          errorData.message;
      }

      if (errorData?.error) {
        errorMessage =
          errorData.error;
      }
    } catch {
      // Keep default error message.
    }

    throw new Error(
      errorMessage
    );
  }

  return response.json();
}


// =====================================================
// WEATHER
// =====================================================

export async function getMetar(
  icao
) {
  return request(
    `/api/weather/${icao}`
  );
}


export async function getTaf(
  icao
) {
  return request(
    `/api/taf/${icao}`
  );
}


// =====================================================
// RISK
// =====================================================

export async function getRisk(
  departure,
  destination
) {
  return request(
    `/api/risk/${departure}/${destination}`
  );
}


// =====================================================
// NOTAMS
// =====================================================

export async function getNotams(
  icao
) {
  return request(
    `/api/notams/${icao}`
  );
}


// =====================================================
// GEMINI AI
// =====================================================

export async function analyzeWithAI(
  context
) {
  return request(
    "/api/ai/analyze",
    {
      method: "POST",

      body: JSON.stringify({
        context,
      }),
    }
  );
}


// =====================================================
// BRIEFING — SAVE
// AUTH TOKEN AUTOMATICALLY INCLUDED
// =====================================================

export async function saveBriefing(
  briefing
) {
  return request(
    "/api/briefings",
    {
      method: "POST",

      body: JSON.stringify({
        briefing,
      }),
    }
  );
}


// =====================================================
// BRIEFING — GET ALL
// AUTH TOKEN AUTOMATICALLY INCLUDED
// =====================================================

export async function getBriefings() {
  return request(
    "/api/briefings"
  );
}


// =====================================================
// BRIEFING — GET ONE
// AUTH TOKEN AUTOMATICALLY INCLUDED
// =====================================================

export async function getBriefingById(
  id
) {
  return request(
    `/api/briefings/${id}`
  );
}


// =====================================================
// AUTHENTICATION — REGISTER
// =====================================================

export async function registerUser(
  name,
  email,
  password
) {
  return request(
    "/api/auth/register",
    {
      method: "POST",

      body: JSON.stringify({
        name,
        email,
        password,
      }),
    }
  );
}


// =====================================================
// AUTHENTICATION — LOGIN
// =====================================================

export async function loginUser(
  email,
  password
) {
  return request(
    "/api/auth/login",
    {
      method: "POST",

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );
}