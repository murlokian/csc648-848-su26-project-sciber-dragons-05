import { initItineraryHeader } from "./features/itinerary.js";
import { initDestinationSearch } from "./features/destinationSearch.js";
import { initDestinationSummary } from "./features/destinationSummary.js";
import { initAuthModals } from "./features/auth.js";
import { initSiteSearch } from "./features/siteSearch.js";
import { initProfileMenu } from "./features/profileMenu.js";
import { initCurrencyConverter } from "./features/currency.js";
import { initTripLists } from "./features/tripList.js";
import { initDatabaseItinerary } from "./features/databaseItinerary.js";
import { initFlightRecommendation } from "./features/flightRecommendation.js";
import { initItineraryAdvisories } from "./features/itineraryAdvisories.js";
import { initAccommodationRecommendation } from "./features/accommodationRecommendation.js";
import { initProgressiveItinerary } from "./features/progressiveItinerary.js";
import { initNotifications } from "./features/notifications.js";
import { initExpenses } from "./features/expenses.js";
import { initProfile } from "./features/profile.js";
import { initDashboard } from "./features/dashboard.js";
import { initCurrencySelection } from "./features/currencySelection.js";
import { initConversionResults } from "./features/conversionResults.js";
import { initTripWizardReset } from "./features/tripWizardReset.js";

/**
 * M4 Localization Testing Engine
 * Hot-swaps UI text strings to validate structural fluidity and layout expansion constraints.
 */
const localeDictionary = {
  'en-US': {
    welcome: "Welcome Back,",
    traveler: "Traveler",
    tagline: "Where will your next journey take you?",
    desc: "Plan trips, manage your budget, organize itineraries, and explore destinations all in one place.",
    recentTrips: "Recent Trips",
    emptyState: "No trips yet. Create your first trip.",
    createNewTripCard: "Create a New Trip"
  },
  'en-GB': {
    welcome: "Welcome Back,",
    traveler: "Traveller",
    tagline: "Where will your next holiday take you?",
    desc: "Plan holidays, manage your budget, organise itineraries, and explore destinations all in one place.",
    recentTrips: "Recent Holidays",
    emptyState: "No holidays logged yet. Create your first holiday.",
    createNewTripCard: "Create a New Holiday"
  },
  'en-AU': {
    welcome: "G'day Back,",
    traveler: "Traveller",
    tagline: "Where will your next holiday take you?",
    desc: "Plan holidays, manage your budget, organise itineraries, and explore destinations all in one place.",
    recentTrips: "Recent Trips",
    emptyState: "No trips sorted yet. Create your first holiday.",
    createNewTripCard: "Create a New Trip"
  },
  'es-ES': {
    welcome: "Bienvenido de nuevo,",
    traveler: "Viajero",
    tagline: "¿A dónde te llevará tu próximo viaje?",
    desc: "Planifica viajes, gasta tu presupuesto, organiza itinerarios y explora destinos, todo en un solo lugar.",
    recentTrips: "Viajes Recientes",
    emptyState: "No hay viajes aún. Crea tu primer viaje.",
    createNewTripCard: "Crear un Nuevo Viaje"
  }
};

function applyLocalizationStrings(locale) {
  const strings = localeDictionary[locale];
  if (!strings) return;

  const h1Block = document.querySelector('.welcome-text h1');
  if (h1Block) h1Block.innerHTML = `${strings.welcome}<br><span>${strings.traveler}</span>`;

  const taglineNode = document.querySelector('.tagline');
  if (taglineNode) taglineNode.textContent = strings.tagline;

  const descNode = document.querySelector('.description');
  if (descNode) descNode.textContent = strings.desc;

  const recentTripsHeading = document.querySelector('.recent-trips h2');
  if (recentTripsHeading) recentTripsHeading.textContent = strings.recentTrips;

  const emptyStateSpan = document.getElementById('trips_empty');
  if (emptyStateSpan) emptyStateSpan.innerHTML = `<span>${strings.emptyState}</span>`;

  const createTripLabel = document.querySelector('.create-label span');
  if (createTripLabel) createTripLabel.textContent = strings.createNewTripCard;
}

function initLocalizationEngine() {
  const btn = document.getElementById('langDropdownBtn');
  const menu = document.getElementById('langDropdownMenu');
  const activeLabel = document.getElementById('activeLangLabel');
  const langItems = document.querySelectorAll('.lang-item');

  if (!btn || !menu) return; // Prevent failure if running on a page without the dropdown

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = menu.hasAttribute('hidden');
    if (isHidden) {
      menu.removeAttribute('hidden');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      menu.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('click', () => {
    menu.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', 'false');
  });

  langItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const selectedLocale = e.target.getAttribute('data-locale');
      
      langItems.forEach(i => i.classList.remove('active'));
      e.target.classList.add('active');
      if (activeLabel) activeLabel.textContent = e.target.textContent;

      applyLocalizationStrings(selectedLocale);
    });
  });
}

// Every page loads this same bundle, so most of these features find none of
// their markup on any given page. Isolating each one keeps a failure in a
// feature that doesn't belong to this page from taking down the ones that do
// — the navbar profile menu in particular, which every page needs.
const FEATURES = [
  // Must run first: it clears leftover wizard state, and the features below
  // read that state as they initialize.
  initTripWizardReset,
  initTripLists,
  initLocalizationEngine, // Cleanly integrated into the initialization queue
  initItineraryHeader,
  // After initItineraryHeader (it needs the hydrated trip context) and
  // before initDatabaseItinerary, which renders the days it fills in.
  initProgressiveItinerary,
  initDatabaseItinerary,
  initDestinationSearch,
  initDestinationSummary,
  initAuthModals,
  initSiteSearch,
  initProfileMenu,
  initCurrencyConverter,
  initFlightRecommendation,
  initItineraryAdvisories,
  initAccommodationRecommendation,
  initNotifications,
  initExpenses,
  initProfile,
  initDashboard,
  initCurrencySelection,
  initConversionResults,
];

document.addEventListener("DOMContentLoaded", async () => {
  for (const init of FEATURES) {
    try {
      // initItineraryHeader hydrates the selected trip; awaiting it
      // (a no-op await for the sync features) lets flight,
      // accommodation, and budget components read that context.
      await init();
    } catch (error) {
      console.error(`${init.name} failed to initialize:`, error);
    }
  }
});

// Trips.html shows an #app-loader while the page's images and styles finish
// loading; wait for the "load" event (not DOMContentLoaded) so it doesn't
// disappear before the page behind it is actually ready.
window.addEventListener("load", () => {
  const appLoader = document.getElementById("app-loader");
  if (!appLoader) return;
  appLoader.style.transition = "opacity 0.3s ease, visibility 0.3s ease";
  appLoader.style.opacity = "0";
  appLoader.style.visibility = "hidden";
  setTimeout(() => appLoader.remove(), 300);
});
