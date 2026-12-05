import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Currency = "USD" | "AUD";

const STORAGE_KEY = "obparts.currency.v1";
const RATE_KEY = "obparts.usd-aud.v1";
const FALLBACK_AUD_RATE = 1.52;
const RATE_TTL = 12 * 60 * 60 * 1000;

function readStoredCurrency(): Currency | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === "USD" || raw === "AUD" ? raw : null;
  } catch {
    return null;
  }
}

function readStoredRate(): number | null {
  try {
    const raw = window.localStorage.getItem(RATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { rate?: number; at?: number };
    if (
      typeof parsed.rate === "number" &&
      parsed.rate > 0 &&
      Date.now() - (parsed.at ?? 0) < RATE_TTL
    ) {
      return parsed.rate;
    }
  } catch {
    /* ignore malformed cache */
  }
  return null;
}

/** AUD for visitors in Australia, USD for every other country. */
function detectCurrency(): Currency {
  if (typeof window === "undefined") return "USD";
  const saved = readStoredCurrency();
  if (saved) return saved;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (zone.startsWith("Australia/")) return "AUD";
  } catch {
    /* fall through to locale check */
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((tag) => tag?.split("-")[1]?.toUpperCase() === "AU") ? "AUD" : "USD";
}

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  /** Formats a USD amount in the active currency. */
  format: (usd: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [audRate, setAudRate] = useState(FALLBACK_AUD_RATE);

  useEffect(() => {
    setCurrencyState(detectCurrency());

    const cached = readStoredRate();
    if (cached) {
      setAudRate(cached);
      return;
    }

    let active = true;
    fetch("https://open.er-api.com/v6/latest/USD")
      .then((res) => res.json())
      .then((data) => {
        const rate = Number(data?.rates?.AUD);
        if (!active || !(rate > 0)) return;
        setAudRate(rate);
        try {
          window.localStorage.setItem(RATE_KEY, JSON.stringify({ rate, at: Date.now() }));
        } catch {
          /* storage may be unavailable */
        }
      })
      .catch(() => {
        /* keep the fallback rate */
      });
    return () => {
      active = false;
    };
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      format: (usd: number) => {
        const amount = currency === "AUD" ? usd * audRate : usd;
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount);
      },
    }),
    [currency, audRate, setCurrency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
