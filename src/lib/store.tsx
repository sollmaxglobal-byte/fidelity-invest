import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Part } from "@/data/parts";
import type { Engine } from "@/data/engines";
import { storeInfo } from "@/data/site";

export type CartLine = {
  id: string;
  kind: "part" | "engine";
  name: string;
  brand: string;
  price: number;
  image: string;
  sku: string;
  weight: number;
  qty: number;
  /** Units available when the line was added, so checkout cannot oversell. */
  stock?: number;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  weight: number;
  shipping: number;
  total: number;
  isOpen: boolean;
  pulse: number;
  freeShipRemaining: number;
  freeShipProgress: number;
  openCart: () => void;
  closeCart: () => void;
  addPart: (part: Part, qty?: number) => void;
  addEngine: (engine: Engine) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "obparts.cart.v1";

export function estimateShipping(weight: number): number {
  if (weight <= 0) return 0;
  if (weight < 5) return 12.95;
  if (weight < 25) return 24.95;
  if (weight < 100) return 59;
  if (weight < 300) return 129;
  return Math.round((249 + (weight - 300) * 0.38) * 100) / 100;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l && l.id && l.qty > 0));
      }
    } catch {
      /* ignore malformed storage */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage may be unavailable */
    }
  }, [lines]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const bump = useCallback(() => setPulse((p) => p + 1), []);

  const addPart = useCallback(
    (part: Part, qty = 1) => {
      if (part.stock <= 0) return;
      setLines((prev) => {
        const existing = prev.find((l) => l.id === part.id);
        if (existing) {
          const nextQty = Math.min(existing.qty + qty, part.stock);
          return prev.map((l) =>
            l.id === part.id ? { ...l, qty: nextQty, stock: part.stock } : l,
          );
        }
        return [
          ...prev,
          {
            id: part.id,
            kind: "part",
            name: part.name,
            brand: part.brand,
            price: part.price,
            image: part.image,
            sku: part.sku,
            weight: part.weight,
            qty: Math.min(qty, part.stock),
            stock: part.stock,
          },
        ];
      });
      bump();
      setIsOpen(true);
    },
    [bump],
  );

  const addEngine = useCallback(
    (engine: Engine) => {
      if (engine.stock <= 0) return;
      setLines((prev) => {
        const existing = prev.find((l) => l.id === engine.id);
        if (existing) {
          return prev.map((l) =>
            l.id === engine.id
              ? { ...l, qty: Math.min(l.qty + 1, engine.stock), stock: engine.stock }
              : l,
          );
        }
        return [
          ...prev,
          {
            id: engine.id,
            kind: "engine",
            name: engine.title,
            brand: engine.brand,
            price: engine.price,
            image: engine.images[0] ?? "",
            sku: engine.id.toUpperCase(),
            weight: engine.weight,
            qty: 1,
            stock: engine.stock,
          },
        ];
      });
      bump();
      setIsOpen(true);
    },
    [bump],
  );

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.id !== id)
        : prev.map((l) =>
            l.id === id ? { ...l, qty: l.stock ? Math.min(qty, l.stock) : qty } : l,
          ),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
    const weight = lines.reduce((n, l) => n + l.weight * l.qty, 0);
    const onlyParts = lines.every((l) => l.kind === "part");
    const shipping =
      lines.length === 0
        ? 0
        : onlyParts && subtotal >= storeInfo.freeShippingThreshold
          ? 0
          : estimateShipping(weight);
    const freeShipRemaining = Math.max(0, storeInfo.freeShippingThreshold - subtotal);
    return {
      lines,
      count,
      subtotal,
      weight,
      shipping,
      total: subtotal + shipping,
      isOpen,
      pulse,
      freeShipRemaining,
      freeShipProgress: Math.min(100, (subtotal / storeInfo.freeShippingThreshold) * 100),
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addPart,
      addEngine,
      setQty,
      remove,
      clear,
    };
  }, [lines, isOpen, pulse, addPart, addEngine, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

/* ---------------- Fitment selection ---------------- */

type Fitment = { year: string; brand: string; hp: string };
type FitmentContextValue = Fitment & {
  setFitment: (next: Partial<Fitment>) => void;
  clearFitment: () => void;
  isComplete: boolean;
};

const FitmentContext = createContext<FitmentContextValue | null>(null);

export function FitmentProvider({ children }: { children: ReactNode }) {
  const [fitment, setState] = useState<Fitment>({ year: "", brand: "", hp: "" });

  const setFitment = useCallback((next: Partial<Fitment>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const value = useMemo(
    () => ({
      ...fitment,
      setFitment,
      clearFitment: () => setState({ year: "", brand: "", hp: "" }),
      isComplete: Boolean(fitment.year && fitment.brand && fitment.hp),
    }),
    [fitment, setFitment],
  );

  return <FitmentContext.Provider value={value}>{children}</FitmentContext.Provider>;
}

export function useFitment() {
  const ctx = useContext(FitmentContext);
  if (!ctx) throw new Error("useFitment must be used inside FitmentProvider");
  return ctx;
}
