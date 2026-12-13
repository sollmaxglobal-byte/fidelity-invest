import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bitcoin,
  Check,
  Clock,
  Copy,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

type CryptoCurrencyId = "btc" | "eth" | "sol" | "usdt";

type CryptoInvoice = {
  id: string;
  currency: string;
  network?: string;
  priceUsd: number;
  payAmount: string;
  payAddress: string;
  status: "waiting" | "confirming" | "confirmed" | "expired";
  txHash?: string;
  expiresAt: string;
  sandbox: boolean;
};

const CURRENCIES: { id: CryptoCurrencyId; label: string; name: string; glyph: string }[] = [
  { id: "btc", label: "BTC", name: "Bitcoin", glyph: "₿" },
  { id: "eth", label: "ETH", name: "Ethereum", glyph: "Ξ" },
  { id: "sol", label: "SOL", name: "Solana", glyph: "◎" },
  { id: "usdt", label: "USDT", name: "Tether", glyph: "₮" },
];

const STEPS = [
  { n: 1, label: "Choose coin" },
  { n: 2, label: "Send payment" },
  { n: 3, label: "Confirmed" },
] as const;

const STATUS_TEXT: Record<CryptoInvoice["status"], string> = {
  waiting: "Waiting for your payment",
  confirming: "Payment detected — confirming on-chain",
  confirmed: "Transaction confirmed",
  expired: "Invoice expired",
};

function formatExpiry(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(ms)) return "—";
  const minutes = Math.max(0, Math.floor(ms / 60000));
  const seconds = Math.max(0, Math.floor((ms % 60000) / 1000));
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

export function CryptoPayment({
  orderNumber,
  amountUsd,
}: {
  orderNumber: string;
  amountUsd: number;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [currency, setCurrency] = useState<CryptoCurrencyId>("btc");
  const [invoice, setInvoice] = useState<CryptoInvoice | null>(null);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expiry, setExpiry] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  // Poll the invoice status while the customer is on step 2.
  useEffect(() => {
    if (step !== 2 || !invoice) return;
    let cancelled = false;
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const statusResponse = await fetch("/api/crypto/invoice-status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: invoice.id }),
        });
        if (!statusResponse.ok) throw new Error("Could not read the invoice status");
        const updated = (await statusResponse.json()) as CryptoInvoice;
        if (cancelled) return;
        // Only merge the mutable fields. expiresAt stays as issued: the status endpoint
        // recomputes it from the payment's created_at, so overwriting could move it.
        setInvoice((prev) =>
          prev
            ? {
                ...prev,
                status: updated.status,
                txHash: updated.txHash ?? prev.txHash,
              }
            : prev,
        );
        if (updated.status === "confirmed") {
          setStep(3);
          stopPolling();
          toast.success("Crypto payment confirmed");
        } else if (updated.status === "expired") {
          stopPolling();
        }
      } catch {
        // Network hiccups are retried on the next tick.
      }
    }, 5000);
    return () => {
      cancelled = true;
      stopPolling();
    };
  }, [step, invoice?.id, stopPolling]);

  useEffect(() => {
    if (!invoice) return;
    const tick = () => setExpiry(formatExpiry(invoice.expiresAt));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [invoice?.expiresAt]);

  async function generateInvoice() {
    setCreating(true);
    try {
      const response = await fetch("/api/crypto/invoice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          orderId: orderNumber,
          priceUsd: amountUsd,
          currency,
          // The public origin the buyer is on, so NOWPayments can reach our IPN route.
          origin: window.location.origin,
        }),
      });
      const result = (await response.json()) as {
        invoice: CryptoInvoice | null;
        error: string | null;
      };
      if (result.error || !result.invoice) {
        toast.error(result.error || "Could not generate the invoice");
        return;
      }
      setInvoice(result.invoice);
      setStep(2);
    } catch (err) {
      toast.error((err as Error)?.message || "Could not generate the invoice");
    } finally {
      setCreating(false);
    }
  }

  function startOver() {
    stopPolling();
    setInvoice(null);
    setStep(1);
  }

  async function copyAddress() {
    if (!invoice) return;
    try {
      await navigator.clipboard.writeText(invoice.payAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy the address");
    }
  }

  const status = invoice?.status ?? "waiting";
  const confirmed = step === 3 || status === "confirmed";
  const expired = status === "expired" && step === 2;
  const coin = CURRENCIES.find((c) => c.id === (invoice?.currency ?? currency)) ?? CURRENCIES[0];
  // USDT arrives as a network-specific code (TRC20/ERC20…); show the network with it.
  const coinLabel = invoice
    ? invoice.network
      ? `${invoice.currency.toUpperCase()} · ${invoice.network}`
      : invoice.currency.toUpperCase()
    : coin.label;

  return (
    <section
      aria-label="Crypto payment"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]"
    >
      {/* ---------- Header ---------- */}
      <header className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-foreground text-primary">
            <Bitcoin className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-[15px] font-semibold leading-tight text-foreground">
              Pay with crypto
            </h3>
            <p className="mt-0.5 text-[11.5px] leading-tight text-slate-500">
              Secure invoice · confirmed automatically
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-600">
          {orderNumber}
        </span>
      </header>

      {/* ---------- Progress ---------- */}
      <div className="flex items-center gap-3 border-y border-slate-200 bg-slate-50/80 px-4 py-3 sm:px-6">
        <ol className="flex shrink-0 items-center gap-1.5">
          {STEPS.map((s) => {
            const done = step > s.n;
            const current = step === s.n;
            return (
              <li key={s.n} className="flex items-center gap-1.5">
                <span
                  aria-current={current ? "step" : undefined}
                  className={`grid h-6 w-6 place-items-center rounded-full border text-[11px] font-semibold transition-colors ${
                    done
                      ? "border-cyan bg-cyan text-white"
                      : current
                        ? "border-foreground bg-foreground text-white"
                        : "border-slate-300 bg-white text-slate-400"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : s.n}
                </span>
                {s.n < STEPS.length && (
                  <span
                    className={`h-px w-5 rounded-full ${step > s.n ? "bg-cyan" : "bg-slate-300"}`}
                  />
                )}
              </li>
            );
          })}
        </ol>
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
            Step {step} of {STEPS.length}
          </p>
          <p className="truncate text-[12px] font-semibold text-foreground">
            {STEPS[step - 1].label}
          </p>
        </div>
      </div>

      {/* ---------- Step 1: choose currency ---------- */}
      {step === 1 && (
        <div className="px-4 py-5 sm:px-6">
          <p className="text-[12.5px] leading-relaxed text-slate-600">
            Choose the coin you will pay with. The exchange rate locks for 30 minutes once the
            invoice is created.
          </p>

          <div role="radiogroup" aria-label="Coin" className="mt-3.5 grid grid-cols-2 gap-2.5">
            {CURRENCIES.map((c) => {
              const selected = currency === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setCurrency(c.id)}
                  className={`relative flex min-h-[58px] items-center gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? "border-foreground bg-foreground/[0.04] ring-1 ring-foreground"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[16px] font-semibold leading-none ${
                      selected ? "bg-foreground text-primary" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {c.glyph}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold leading-tight text-foreground">
                      {c.label}
                    </span>
                    <span className="block truncate text-[10.5px] leading-tight text-slate-500">
                      {c.name}
                    </span>
                  </span>
                  {selected && (
                    <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-cyan text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                Amount due
              </p>
              <p className="mt-0.5 text-[10.5px] text-slate-500">Rate locks when you continue</p>
            </div>
            <p className="font-display text-[18px] font-semibold leading-none text-foreground">
              ${amountUsd.toFixed(2)}
              <span className="ml-1 font-sans text-[10.5px] font-medium text-slate-500">USD</span>
            </p>
          </div>

          <button
            type="button"
            onClick={generateInvoice}
            disabled={creating}
            className="btn-signal mt-4 min-h-[48px] w-full disabled:opacity-60"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating invoice…
              </>
            ) : (
              <>
                Continue to payment <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-slate-500">
            <Lock className="h-3 w-3 shrink-0" /> Non-custodial invoice, settled on-chain
          </p>
        </div>
      )}

      {/* ---------- Step 2: pay the invoice ---------- */}
      {step === 2 && invoice && !confirmed && (
        <div className="space-y-3 px-4 py-5 sm:px-6">
          {expired ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
              <p className="flex items-start gap-2 text-[12.5px] font-medium text-amber-900">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                This invoice expired before payment arrived. Create a fresh one to continue.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-lg bg-foreground px-4 py-3.5 text-white">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                    Send exactly
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-white/85">
                    <Clock className="h-3 w-3" /> {expiry}
                  </span>
                </div>
                <p className="mt-1.5 break-all font-mono text-[22px] font-semibold leading-tight">
                  {invoice.payAmount}{" "}
                  <span className="text-[12px] font-medium text-white/60">{coinLabel}</span>
                </p>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="flex items-center justify-between gap-2 px-3.5 pt-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                    {coin.name} address
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
                    {coinLabel}
                  </span>
                </div>
                <p className="break-all px-3.5 py-2 font-mono text-[11.5px] leading-relaxed text-foreground">
                  {invoice.payAddress}
                </p>
                <button
                  type="button"
                  onClick={copyAddress}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-2 border-t px-3.5 text-[12px] font-semibold transition-colors ${
                    copied
                      ? "border-cyan/30 bg-cyan/5 text-cyan"
                      : "border-slate-200 text-foreground hover:bg-slate-50"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" /> Address copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> Copy address
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-4">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(invoice.payAddress)}`}
                  alt={`QR code for the ${invoice.currency.toUpperCase()} payment address`}
                  width={168}
                  height={168}
                  className="h-[168px] w-[168px] rounded-md border border-slate-200 bg-white p-2"
                />
                <p className="text-[11px] text-slate-500">Scan with any wallet app</p>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-3">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan/60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
                </span>
                <p className="min-w-0 text-[12px] font-medium leading-snug text-foreground">
                  {STATUS_TEXT[status]}
                </p>
                <span className="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  Auto
                </span>
              </div>
            </>
          )}

          <button type="button" onClick={startOver} className="btn-ghost min-h-[46px] w-full">
            {expired ? (
              <>
                <RefreshCw className="h-4 w-4" /> Create a new invoice
              </>
            ) : (
              <>
                <ArrowLeft className="h-4 w-4" /> Choose another coin
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[10.5px] leading-relaxed text-slate-500">
            <ShieldCheck className="h-3 w-3 shrink-0" /> This page updates by itself once the
            payment is seen on-chain.
          </p>
        </div>
      )}

      {/* ---------- Step 3: confirmed ---------- */}
      {confirmed && invoice && (
        <div className="px-4 py-6 text-center sm:px-6">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/40 bg-cyan/5 text-cyan">
            <BadgeCheck className="h-7 w-7" />
          </span>
          <h4 className="mt-3 font-display text-[17px] font-semibold text-foreground">
            Payment confirmed
          </h4>
          <p className="mx-auto mt-1 max-w-xs text-[12.5px] leading-relaxed text-slate-600">
            We received your {invoice.currency.toUpperCase()} payment for order {orderNumber}.
          </p>

          {invoice.txHash && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                Transaction hash
              </span>
              <p className="mt-1.5 break-all font-mono text-[11px] leading-relaxed text-foreground">
                {invoice.txHash}
              </p>
            </div>
          )}

          <ul className="mt-4 space-y-2 text-left">
            {["Receipt and invoice copy sent to your email", "Your order moves to processing"].map(
              (line, i) => (
                <li key={line} className="flex items-start gap-2 text-[12px] text-slate-600">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-cyan/10 font-mono text-[9px] font-semibold text-cyan">
                    {i + 1}
                  </span>
                  {line}
                </li>
              ),
            )}
          </ul>

          <Link to="/" className="btn-ghost mt-5 min-h-[46px] w-full">
            Continue shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {invoice?.sandbox && (
        <p className="border-t border-slate-200 bg-amber-50 px-4 py-2.5 text-[10.5px] font-medium text-amber-800 sm:px-6">
          Test mode — add your NOWPayments keys in the admin panel to accept live crypto payments
        </p>
      )}
    </section>
  );
}

export default CryptoPayment;
