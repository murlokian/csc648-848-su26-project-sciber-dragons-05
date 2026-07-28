import { initItineraryHeader } from "./features/itinerary.js";
import { initDestinationSearch } from "./features/destinationSearch.js";
import { initDestinationSummary } from "./features/destinationSummary.js";
import { initAuthModals } from "./features/auth.js";
import { initSiteSearch } from "./features/siteSearch.js";
import { initProfileMenu } from "./features/profileMenu.js";

document.addEventListener("DOMContentLoaded", () => {
    initItineraryHeader();
    initDestinationSearch();
    initDestinationSummary();
    initAuthModals();
    initSiteSearch();
    initProfileMenu();
});

// Automatically removes the App Loader screen elements when the browser window finishes loading the page.
window.addEventListener('load', () => {
    const appLoader = document.getElementById('app-loader');
    if (appLoader) {
        appLoader.style.transition = 'opacity 0.3s ease, visibility 0.3s ease';
        appLoader.style.opacity = '0';
        appLoader.style.visibility = 'hidden';
        
        // Remove from DOM completely after fade transition completes
        setTimeout(() => appLoader.remove(), 300);
    }
});

