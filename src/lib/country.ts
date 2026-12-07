import { warehouses, type Warehouse } from "@/data/site";

export type Country = { code: string; name: string };

/** Common countries shown in the checkout country selector. */
const COUNTRY_CODES = [
  "US",
  "AU",
  "NZ",
  "CA",
  "GB",
  "IE",
  "MX",
  "DE",
  "FR",
  "ES",
  "IT",
  "NL",
  "BE",
  "CH",
  "AT",
  "PT",
  "SE",
  "NO",
  "DK",
  "FI",
  "PL",
  "GR",
  "JP",
  "KR",
  "CN",
  "IN",
  "SG",
  "PH",
  "TH",
  "MY",
  "ID",
  "ZA",
  "BR",
  "AR",
  "CL",
  "AE",
  "SA",
  "TR",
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

/** Best-effort country detection from the browser time zone and locale. */
export function detectCountryCode(): string {
  if (typeof window === "undefined") return "US";
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (zone.startsWith("Australia/")) return "AU";
  } catch {
    /* fall through to the locale check */
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of languages) {
    const region = tag?.split("-")[1]?.toUpperCase();
    if (region && /^[A-Z]{2}$/.test(region)) return region;
  }
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (zone.startsWith("America/")) return "US";
  } catch {
    /* keep the default */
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
