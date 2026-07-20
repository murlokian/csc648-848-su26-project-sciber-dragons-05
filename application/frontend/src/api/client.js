export const API_BASE_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") ? "http://localhost:3000/api" : "/api";

export async function fetchDestinationSuggestions(query) {
  try {
    const response = await fetch(`${API_BASE_URL}/destinations/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
<<<<<<< Updated upstream
      throw new Error(`Server returned status code: ${response.status}`);
=======
      throw new Error(`Server tracking failed with status ${response.status}`);
>>>>>>> Stashed changes
    }
    const data = await response.json();
    return Array.isArray(data.results) ? data.results : [];
  } catch (error) {
<<<<<<< Updated upstream
    throw error; // Forward the error to allow the client fallback mechanic to execute
=======
    throw error;
>>>>>>> Stashed changes
  }
}

export async function fetchPopularDestinations(limit = 5) {
  const response = await fetch(`${API_BASE_URL}/destinations/popular?limit=${limit}`);
  if (!response.ok) {
    throw new Error("Popular destinations request failed.");
  }
  const data = await response.json();
  return Array.isArray(data.results) ? data.results : [];
}

export async function registerAccount({ name, email, username, password }) {
  const response = await fetch(API_BASE_URL + "/auth/register", {
    method: "POST",
<<<<<<< Updated upstream
    headers: { "Content-Type": "application/json" },
=======
    headers: {
      "Content-Type": "application/json",
    },
>>>>>>> Stashed changes
    body: JSON.stringify({ name, email, username, password }),
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export async function loginAccount({ email, password }) {
  const response = await fetch(API_BASE_URL + "/auth/login", {
    method: "POST",
<<<<<<< Updated upstream
    headers: { "Content-Type": "application/json" },
=======
    headers: {
      "Content-Type": "application/json",
    },
>>>>>>> Stashed changes
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
<<<<<<< Updated upstream
}
=======
}
>>>>>>> Stashed changes
