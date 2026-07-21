import { fetchDestinationSuggestions, fetchPopularDestinations } from "../api/client.js";
import { normalizeDestinationName } from "../utils/text.js";

export function initDestinationSearch() {
  const searchInput = document.getElementById("dest_search");
  const suggestionsList = document.getElementById("destination_suggestions");
  const nextBtn = document.querySelector(".next_btn");
  const validationMessage = document.getElementById("destination_validation");
  
  // UI State reference connectors
  const spinner = document.getElementById("search_spinner");
  const errorContainer = document.getElementById("search_error_container");
  const errorText = document.getElementById("search_error_text");
  const retryBtn = document.getElementById("search_retry_btn");

  if (!searchInput || !suggestionsList || !nextBtn) return;
  let searchTimeout;
  let currentResults = [];

  function showSpinner() { if (spinner) spinner.classList.remove("hidden"); }
  function hideSpinner() { if (spinner) spinner.classList.add("hidden"); }

  function displayErrorState(message) {
    if (!errorContainer || !errorText) return;
    errorText.textContent = message;
    errorContainer.classList.remove("hidden");
  }

  function clearErrorState() {
    if (errorContainer) errorContainer.classList.add("hidden");
  }

  function findExactDestination(value, destinations = currentResults) {
    const normalizedValue = normalizeDestinationName(value);
    return destinations.find((destination) =>
      normalizeDestinationName(destination.name) === normalizedValue) || null;
  }

  function setValidationMessage(message) {
    if (!validationMessage) return;
    validationMessage.textContent = message;
  }

  function setNextDestination(destination) {
    nextBtn.href = `Budget.html?destination=${encodeURIComponent(destination.name)}`;
    nextBtn.classList.remove("disabled");
    nextBtn.setAttribute("aria-disabled", "false");
    setValidationMessage("");
  }

  function disableNext(message) {
    nextBtn.href = "#";
    nextBtn.classList.add("disabled");
    nextBtn.setAttribute("aria-disabled", "true");
    setValidationMessage(message);
  }

  function validateDestination(showMessage = false) {
    const query = searchInput.value.trim();
    if (!query) {
      disableNext("");
      return null;
    }
    const searchPool = currentResults.length > 0 ? currentResults : (window.destinationDetails || []);
    const destination = findExactDestination(query, searchPool);
    if (destination) {
      setNextDestination(destination);
      return destination;
    }
    disableNext(showMessage ? "Please choose a destination from the database suggestions." : "");
    return null;
  }

  async function validateDestinationFromDatabase(showMessage = false) {
    const query = searchInput.value.trim();
    if (!query) {
      disableNext(showMessage ? "Please enter a destination." : "");
      return null;
    }
    try {
      await loadSuggestions(query);
      const searchPool = currentResults.length > 0 ? currentResults : (window.destinationDetails || []);
      const destination = findExactDestination(query, searchPool);
      if (destination) {
        setNextDestination(destination);
        return destination;
      }
      disableNext(showMessage ? "Please choose a destination from the database suggestions." : "");
      return null;
    } catch (error) {
      return null;
    }
  }

  function hideSuggestions() {
    suggestionsList.style.display = "none";
    suggestionsList.innerHTML = "";
  }

  async function loadSuggestions(query) {
    showSpinner();
    clearErrorState();
    setValidationMessage("");
    try {
      const results = await fetchDestinationSuggestions(query);
      hideSpinner();
      if (results.length > 0) {
        currentResults = results;
        showSuggestions(results);
        return;
      }
      
      let popular = [];
      try { popular = await fetchPopularDestinations(); } catch (error) { popular = []; }
      currentResults = popular;
      showSuggestions(popular, `No matches for "${query}" — popular destinations:`);
    } catch (error) {
      hideSpinner();
      console.warn("Backend 500 error intercepted. Loading inline destinationDetails seed array.");
      
      // FALLBACK COUPLING: Query the client side seed array when database errors trigger
      const seedArray = window.destinationDetails || [];
      const normalizedQuery = query.toLowerCase().trim();
      const localMatches = seedArray.filter(dest =>
        dest.name.toLowerCase().includes(normalizedQuery)
      );
      
      currentResults = localMatches;
      
      if (localMatches.length > 0) {
        showSuggestions(localMatches, `Suggestions for "${query}":`);
      } else {
        const fallbackPopular = seedArray.slice(0, 5);
        currentResults = fallbackPopular;
        showSuggestions(fallbackPopular, "Popular destinations:");
      }
      
      // Unhide the visible error notification to let the user know the backend hit a snag
      displayErrorState("⚠ Search server is currently running offline.");
    }
  }

  function showSuggestions(destinations, headerMessage = "") {
    suggestionsList.innerHTML = "";
    if (destinations.length === 0) {
      hideSuggestions();
      return;
    }
    if (headerMessage) {
      const header = document.createElement("li");
      header.className = "suggestion-header";
      header.style.cssText = "padding: 8px 12px; color: #777; font-size: 13px; font-weight: bold; background: #eee; list-style: none;";
      header.textContent = headerMessage;
      suggestionsList.appendChild(header);
    }
    destinations.forEach((destination) => {
      const item = document.createElement("li");
      item.className = "suggestion-li-item"; 
      
      const name = document.createElement("div");
      name.className = "suggestion-name";
      name.textContent = destination.name;
      
      const detailsElement = document.createElement("div");
      detailsElement.className = "suggestion-details";
      const details = [destination.locationName, destination.countryName].filter(Boolean).join(", ");
      detailsElement.textContent = details;
      
      item.appendChild(name);
      item.appendChild(detailsElement);
      item.addEventListener("click", () => {
        searchInput.value = destination.name;
        currentResults = [destination]; 
        setNextDestination(destination);
        hideSuggestions();
      });
      
      suggestionsList.appendChild(item);
    });
    suggestionsList.style.display = "block";
  }

  disableNext("");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim();
    clearTimeout(searchTimeout);
    currentResults = [];
    disableNext("");
    clearErrorState();
    if (query.length < 1) {
      hideSuggestions();
      hideSpinner();
      return;
    }
    searchTimeout = setTimeout(async () => {
      try {
        await loadSuggestions(query);
        validateDestination(false);
      } catch (error) {
        // Handled internally inside loadSuggestions()
      }
    }, 250);
  });

  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      const query = searchInput.value.trim();
      if (query) loadSuggestions(query);
    });
  }

  searchInput.addEventListener("blur", () => {
    setTimeout(() => {
      validateDestination(Boolean(searchInput.value.trim()));
    }, 150);
  });

  nextBtn.addEventListener("click", async (event) => {
    const destination = validateDestination(false);
    if (destination) return;
    event.preventDefault();
    const databaseDestination = await validateDestinationFromDatabase(true);
    if (databaseDestination) {
      window.location.href = nextBtn.href;
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".destination-search")) {
      hideSuggestions();
    }
  });

  const initialQuery = new URLSearchParams(window.location.search).get("q");
  if (initialQuery) {
    searchInput.value = initialQuery;
    searchInput.dispatchEvent(new Event("input"));
    searchInput.focus();
  }
}
