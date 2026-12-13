import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bitcoin,
  Check,
  Clock,
  Coins,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";


type CryptoCurrencyId = "btc" | "eth" | "sol" | "usdt";

type CryptoInvoice = {
  id: string;
  currency: string;
  priceUsd: number;
  payAmount: string;
  payAddress: string;
  status: "waiting" | "confirming" | "confirmed" | "expired";
  txHash?: string;
  expiresAt: string;
  sandbox: boolean;
};

const CURRENCIES: { id: CryptoCurrencyId; label: string; name: string }[] = [
  { id: "btc", label: "BTC", name: "Bitcoin" },
  { id: "eth", label: "ETH", name: "Ethereum" },
  { id: "sol", label: "SOL", name: "Solana" },
  { id: "usdt", label: "USDT", name: "Tether" },
];

const STATUS_TEXT: Record<CryptoInvoice["status"], string> = {
  waiting: "Awaiting payment",
  confirming: "Payment detected - confirming on-chain",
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
        // Only merge the mutable fields; the status endpoint may not echo amount/address.
        setInvoice((prev) =>
          prev
            ? {
                ...prev,
                status: updated.status,
                txHash: updated.txHash ?? prev.txHash,
                expiresAt: updated.expiresAt,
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
        body: JSON.stringify({ orderId: orderNumber, priceUsd: amountUsd, currency }),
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

  return (
    <div className="border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bitcoin className="h-4 w-4 text-signal" />
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-slate-800">
            Pay with crypto
          </h3>
        </div>
        <span className="tech-label">Order {orderNumber}</span>
      </div>

      <div className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
        {[1, 2, 3].map((n) => (
          <span key={n} className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                step >= n
                  ? "border-signal bg-signal text-white"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              {n}
            </span>
            {n < 3 && <span className="h-px w-6 bg-slate-200" />}
          </span>
        ))}
      </div>

      {/* ---------- Step 1: choose currency ---------- */}
      {step === 1 && (
        <div className="mt-5">
          <p className="text-[12.5px] text-slate-600">
            Select a coin to pay with. The exchange rate locks when the invoice is generated.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CURRENCIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCurrency(c.id)}
                className={`border p-3 text-left transition-colors ${
                  currency === c.id
                    ? "border-signal bg-signal/5"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-900">
                  {c.label}
                </span>
                <span className="mt-0.5 block text-[10.5px] text-slate-500">{c.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="tech-label">Total</span>
            <span className="font-display text-base font-semibold text-slate-900">
              ${amountUsd.toFixed(2)}{" "}
              <span className="text-[12px] font-normal text-slate-500">USD</span>
            </span>
          </div>

          <button
            type="button"
            onClick={generateInvoice}
            disabled={creating}
            className="btn-signal mt-4 w-full disabled:opacity-60"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating invoice…
              </>
            ) : (
              <>
                <Coins className="h-4 w-4" /> Generate crypto invoice
              </>
            )}
          </button>
        </div>
      )}

      {/* ---------- Step 2: pay the invoice ---------- */}
      {step === 2 && invoice && !confirmed && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="tech-label">Send exactly</span>
            <span className="font-mono text-sm font-semibold text-slate-900">
              {invoice.payAmount} {invoice.currency.toUpperCase()}
            </span>
          </div>

          <div className="border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="tech-label">Payment address</span>
              <button
                type="button"
                onClick={copyAddress}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-signal" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 break-all font-mono text-[11.5px] leading-relaxed text-slate-800">
              {invoice.payAddress}
            </p>
          </div>

          {expired ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 border border-slate-200 bg-slate-50 p-3 text-[12.5px] text-slate-600">
                <TriangleAlert className="h-4 w-4 shrink-0 text-slate-500" />
                This invoice expired. Generate a new one to continue.
              </div>
              <button type="button" onClick={startOver} className="btn-ghost w-full">
                <RefreshCw className="h-4 w-4" /> Start over
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-start">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(invoice.payAddress)}`}
                alt={`QR code for the ${invoice.currency.toUpperCase()} payment address`}
                width={140}
                height={140}
                className="h-[140px] w-[140px] border border-slate-200 bg-white p-1.5"
              />
              <div className="flex-1 space-y-2">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-slate-500">
                  <Clock className="h-3.5 w-3.5" /> Expires in {expiry}
                </p>
                <p
                  className={`flex items-center gap-2 text-[12.5px] font-medium ${
                    status === "confirming" ? "text-signal" : "text-slate-700"
                  }`}
                >
                  {status === "confirming" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-cyan" />
                  )}
                  {STATUS_TEXT[status]}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={startOver}
            className="mx-auto flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Choose another coin
          </button>
        </div>
      )}

      {/* ---------- Step 3: confirmed ---------- */}
      {confirmed && invoice && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
            <BadgeCheck className="h-5 w-5 text-signal" />
            {STATUS_TEXT.confirmed}
          </div>
          {invoice.txHash && (
            <div className="border border-slate-200 bg-slate-50 p-3">
              <span className="tech-label">Transaction hash</span>
              <p className="mt-2 break-all font-mono text-[11.5px] leading-relaxed text-slate-800">
                {invoice.txHash}
              </p>
            </div>
          )}
          <p className="text-[12.5px] text-slate-600">
            Payment for order {orderNumber} is complete. We&apos;ll email your receipt and shipping
            details.
          </p>
        </div>
      )}

      {invoice?.sandbox && (
        <p className="mt-4 border-t border-slate-200 pt-3 text-[11.5px] font-medium text-amber-600">
          Test mode - add NOWPAYMENTS_API_KEY to accept live crypto payments
        </p>
      )}
    </div>
  );
}

export default CryptoPayment;
