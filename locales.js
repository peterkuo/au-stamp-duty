'use strict';

// (A)-class Australia-specific app: UI supports English (en) only.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "AU Stamp Duty & FHOG",
    "regionBadge": "AU Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "heroLabel": "Estimated Transfer Duty",
    "statusExempt": "Full exemption ($0)",
    "statusConcession": "Concessional rate",
    "statusStandard": "Standard duty",
    "statusForeign": "Foreign surcharge incl.",
    "savingLabel": "Concession saved",
    "fhogLabel": "FHOG / Grant",
    "netUpfrontLabel": "Net after grant",
    "effRateLabel": "Effective rate",
    "share": "Share",
    "shareCopied": "Comparison copied to clipboard.",
    "shareFailed": "Unable to share or copy.",
    "copySummary": "Copy",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "reset": "Reset",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "stateLabel": "State / Territory",
    "valueLabel": "Property Value (AUD)",
    "buyerLabel": "Buyer Profile",
    "buyerFhb": "First Home Buyer",
    "buyerPpr": "Owner-Occupier",
    "buyerInvestor": "Investor",
    "propLabel": "Property Type",
    "propEstablished": "Established Home",
    "propNew": "Brand New Home",
    "propLand": "Vacant Land",
    "compareTitle": "All 8 States & Territories (Net Duty − Grant)",
    "compareHint": "Tap any row to switch state",
    "colState": "State",
    "colDuty": "Duty",
    "colFhog": "Grant",
    "colNet": "Net",
    "bestTag": "Lowest",
    "disclaimerShort": "Local estimate only (Australia FY2025–2026 rules). Not official legal, tax, or financial advice.",
    "settingsHeading": "Additional Settings",
    "foreignToggleLabel": "Foreign purchaser surcharge (7%–9% depending on state)",
    "foreignNote": "Foreign buyers generally pay an extra surcharge (NSW 9%, VIC/QLD/TAS 8%, WA/SA 7%; ACT/NT 0% transfer surcharge) and are ineligible for domestic FHB concessions or FHOG.",
    "regionHeading": "Applicable Region & 2025–26 Data Sources",
    "regionNotice": "Built strictly for Australian residential property transfer duty (AU). Rates reflect FY2025–26 schedules published by Revenue NSW (incl. FHBAS $800k–$1M), SRO Victoria (FHB $600k–$750k & PPR ≤$550k), QRO Queensland (FHB new-home full exemption from May 2025, $30k FHOG), RevenueWA (May 2026 unified $600k/$800k FHOR, $10k FHOG), RevenueSA (new-home full exemption, $15k FHOG), SRO Tasmania (established FHB ≤$750k exemption, $30k FY25–26 FHOG), ACT Revenue Office (HBCS ≤$1M, no FHOG), and NT Territory Revenue Office ($50k HomeGrown Grant for new homes).",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "shareApp": "Share this app"
  }
};

function matchLanguage(candidate) {
  if (!candidate) return null;
  const normalized = String(candidate).trim().toLowerCase();
  if (!normalized) return null;
  const base = normalized.split('-')[0];
  return base === 'en' ? 'en' : null;
}

function detectLanguage(preferred = [], fallback = 'en') {
  const list = Array.isArray(preferred) ? preferred : [preferred];
  if (list.length > 0) {
    return matchLanguage(list[0]) || 'en';
  }
  return matchLanguage(fallback) || 'en';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
