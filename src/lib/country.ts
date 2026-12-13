import { warehouses, type Warehouse } from "@/data/site";
import { TIMEZONE_COUNTRY } from "@/lib/country-timezones";

export type Country = { code: string; name: string };

/** Every ISO 3166-1 alpha-2 country code, so checkout can ship anywhere. */
const COUNTRY_CODES = [
  "AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU", "AW", "AX",
  "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ",
  "BR", "BS", "BT", "BV", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK",
  "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM",
  "DO", "DZ", "EC", "EE", "EG", "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR",
  "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS",
  "GT", "GU", "GW", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN",
  "IO", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN",
  "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV",
  "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ",
  "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI",
  "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM",
  "PN", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC",
  "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV",
  "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR",
  "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI",
  "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW",
];

export function countryName(code: string): string {
  const normalized = (code || "").toUpperCase();
  if (!normalized) return "United States";
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(normalized);
    if (name) return name;
  } catch {
    /* Intl.DisplayNames may be unavailable */
  }
  return normalized;
}

export const COUNTRIES: Country[] = COUNTRY_CODES.map((code) => ({
  code,
  name: countryName(code),
})).sort((a, b) => a.name.localeCompare(b.name));

const COUNTRY_CODE_SET = new Set(COUNTRY_CODES);

/**
 * Best-effort country detection: the browser time zone (from the tz database) is the
 * most reliable offline signal, then the region of the visitor's locale, then the US.
 */
export function detectCountryCode(): string {
  if (typeof window === "undefined") return "US";
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const byZone = TIMEZONE_COUNTRY[zone];
    if (byZone) return byZone;
  } catch {
    /* fall through to the locale check */
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of languages) {
    for (const part of (tag || "").split("-").slice(1)) {
      const region = part.toUpperCase();
      if (region.length === 2 && COUNTRY_CODE_SET.has(region)) return region;
    }
  }
  return "US";
}

/** Australia routes to the Australian WhatsApp; every other country uses the USA WhatsApp. */
export function warehouseForCountry(code: string): Warehouse {
  const us = warehouses.find((w) => w.id === "us") ?? warehouses[0];
  if ((code || "").toUpperCase() === "AU") {
    return warehouses.find((w) => w.id === "au") ?? us;
  }
  return us;
}
