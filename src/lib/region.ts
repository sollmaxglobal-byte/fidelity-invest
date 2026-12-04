// Zones that sit in Europe but are not named Europe/*.
const EXTRA_EUROPE_ZONES = new Set([
  "Atlantic/Reykjavik",
  "Atlantic/Canary",
  "Atlantic/Madeira",
  "Atlantic/Faroe",
  "Asia/Istanbul",
  "Asia/Nicosia",
]);

const EUROPE_REGIONS = new Set([
  "AD",
  "AL",
  "AT",
  "BA",
  "BE",
  "BG",
  "CH",
  "CY",
  "CZ",
  "DE",
  "DK",
  "EE",
  "ES",
  "FI",
  "FR",
  "GB",
  "GR",
  "HR",
  "HU",
  "IE",
  "IS",
  "IT",
  "LI",
  "LT",
  "LU",
  "LV",
  "MC",
  "MD",
  "ME",
  "MK",
  "MT",
  "NL",
  "NO",
  "PL",
  "PT",
  "RO",
  "RS",
  "SE",
  "SI",
  "SK",
  "SM",
  "UA",
  "VA",
]);

/** True when the visitor's browser reports a European time zone or locale region. */
export function isEuropeanVisitor() {
  if (typeof window === "undefined") return false;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (zone.startsWith("Europe/") || EXTRA_EUROPE_ZONES.has(zone)) return true;
  } catch {
    // Fall through to the locale check below.
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((tag) => {
    const region = tag?.split("-")[1]?.toUpperCase();
    return region ? EUROPE_REGIONS.has(region) : false;
  });
}
