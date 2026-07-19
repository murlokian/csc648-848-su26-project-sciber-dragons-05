import { fetchDestinationSuggestions, fetchPopularDestinations } from "../api/client.js";
import { normalizeDestinationName } from "../utils/text.js";

export function initDestinationSearch() {
  const searchInput = document.getElementById("dest_search");
  const suggestionsList = document.getElementById("destination_suggestions");
  const nextBtn = document.querySelector(".next_btn");
  const validationMessage = document.getElementById("destination_validation");

  if (!searchInput || !suggestionsList || !nextBtn) return;

  let searchTimeout;
  let currentResults = [];

  function findExactDestination(value, destinations = currentResults) {
    const normalizedValue = normalizeDestinationName(value);
    return destinations.find((destination) => normalizeDestinationName(destination.name) === normalizedValue) || null;
  }

  function setValidationMessage(message) {
    if (!validationMessage) return;
    validationMessage.textContent = message;
  }

  function setNextDestination(destination) {
    nextBtn.href = `Budget.html?destination=${encodeURIComponent(destination.name)}`;
    nextBtn.classList.remove("disabled");
    nextBtn.removeAttribute("aria-disabled");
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
    disableNext(showMessage ? "Please choose a destination from the suggestions." : "");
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
      disableNext(showMessage ? "Please choose a destination from the suggestions." : "");
      return null;
    } catch (error) {
      const localMatches = (window.destinationDetails || []).filter(dest => 
        dest.name.toLowerCase().includes(query.toLowerCase())
      );
      currentResults = localMatches;
      const destination = findExactDestination(query, localMatches);
      if (destination) {
        setNextDestination(destination);
        return destination;
      }
      disableNext(showMessage ? "Please choose a destination from the suggestions." : "");
      return null;
    }
  }

  function hideSuggestions() {
    suggestionsList.style.display = "none";
    suggestionsList.innerHTML = "";
  }

  async function loadSuggestions(query) {
    try {
      const results = await fetchDestinationSuggestions(query);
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
      console.warn("Backend 500 error intercepted. Loading inline seed fallback array instead.");
      
      // Client side text filtering loop targeting local fallback memory storage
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
      header.style.cssText = "padding: 8px 12px; color: #555; font-size: 13px; font-weight: bold; background: #eee; list-style: none;";
      header.textContent = headerMessage;
      suggestionsList.appendChild(header);
    }
    destinations.forEach((destination) => {
      const item = document.createElement("li");
      item.style.cssText = "padding: 12px; cursor: pointer; list-style: none; color: #222; background: #fff; border-bottom: 1px solid #eee; font-weight: bold;";
      
      const name = document.createElement("div");
      name.textContent = destination.name;
      
      const detailsElement = document.createElement("div");
      const details = [destination.locationName, destination.countryName].filter(Boolean).join(", ");
      detailsElement.style.cssText = "font-size: 12px; color: #666; font-weight: normal; margin-top: 2px;";
      detailsElement.textContent = details;
      
      item.appendChild(name);
      item.appendChild(detailsElement);
      item.addEventListener("click", () => {
        searchInput.value = destination.name;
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

    if (query.length < 1) {
      hideSuggestions();
      return;
    }

    searchTimeout = setTimeout(async () => {
      try {
        await loadSuggestions(query);
        validateDestination(false);
      } catch (error) {
        const seedArray = window.destinationDetails || [];
        const localMatches = seedArray.filter(dest => dest.name.toLowerCase().includes(query.toLowerCase()));
        currentResults = localMatches;
        showSuggestions(localMatches, `Suggestions for "${query}":`);
      }
    }, 250);
  });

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
