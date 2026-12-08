import { useCallback, useEffect, useState } from "react";
import { Mail, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { TechLabel } from "@/components/store/Brand";
import { warehouses, whatsappHref } from "@/data/site";

type RequestStatus = "new" | "contacted" | "quoted" | "closed";

type ProductRequest = {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string | null;
  warehouse: string;
  product: string;
  part_number: string | null;
  quantity: string | null;
  details: string | null;
  status: RequestStatus;
  created_at: string;
};

const statuses: RequestStatus[] = ["new", "contacted", "quoted", "closed"];

const statusTone: Record<RequestStatus, string> = {
  new: "border-cyan/50 bg-cyan/10 text-cyan",
  contacted: "border-gold/50 bg-gold/10 text-gold",
  quoted: "border-slate-300 bg-slate-100 text-slate-800",
  closed: "border-slate-300 text-slate-500",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProductRequests() {
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: loadError } = await dbUntyped
      .from("product_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setLoading(false);
    if (loadError) {
      setError(loadError.message as string);
      return;
    }
    setError(null);
    setRequests((data ?? []) as ProductRequest[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(id: string, status: RequestStatus) {
    const previous = requests;
    setRequests((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
    const { error: updateError } = await dbUntyped
      .from("product_requests")
      .update({ status })
      .eq("id", id);
    if (updateError) {
      setRequests(previous);
      toast.error("Could not update the request status.");
      return;
    }
    toast.success(`Marked as ${status}.`);
  }

  const newCount = requests.filter((row) => row.status === "new").length;

  return (
    <div className="mt-6 border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Product requests</TechLabel>
          <p className="mt-2 text-sm text-slate-500">
            Requests submitted from the product request form. Contact the customer, then set the
            status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {newCount > 0 && (
            <span className="border border-cyan/50 bg-cyan/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
              {newCount} new
            </span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            className="btn-ghost inline-flex items-center gap-2"
            aria-label="Refresh product requests"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load requests: {error}
        </p>
      )}

      {!error && loading && requests.length === 0 && (
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          Loading requests…
        </p>
      )}

      {!error && !loading && requests.length === 0 && (
        <p className="mt-5 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
          No product requests yet. Submissions from the product request page appear here.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {requests.map((request) => {
          const warehouse = warehouses.find((w) => w.id === request.warehouse) ?? warehouses[0];
          const phoneDigits = (request.phone ?? "").replace(/\D/g, "");
          return (
            <article key={request.id} className="border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-cyan">{request.reference}</span>
                    <span className="border border-slate-300 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                      {warehouse.code}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                      {formatDate(request.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl leading-tight">{request.product}</h3>
                  <p className="mt-1 text-[12.5px] text-slate-600">
                    {request.name}
                    {request.quantity ? ` · Qty ${request.quantity}` : ""}
                    {request.part_number ? ` · Part # ${request.part_number}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${statusTone[request.status]}`}
                  >
                    {request.status}
                  </span>
                  <select
                    value={request.status}
                    onChange={(e) => void updateStatus(request.id, e.target.value as RequestStatus)}
                    aria-label={`Status for ${request.reference}`}
                    className="border border-slate-300 bg-white px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-700 focus:outline-none"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status} className="bg-white">
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {request.details && (
                <p className="mt-3 whitespace-pre-line border-l border-slate-200 pl-3 text-[12.5px] leading-relaxed text-slate-600">
                  {request.details}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`mailto:${request.email}?subject=${encodeURIComponent(
                    `Your product request ${request.reference}`,
                  )}`}
                  className="inline-flex items-center gap-1.5 border border-slate-300 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-700 transition hover:border-cyan/50 hover:text-cyan"
                >
                  <Mail className="h-3 w-3" /> {request.email}
                </a>
                {request.phone && (
                  <>
                    <a
                      href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 border border-slate-300 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-700 transition hover:border-cyan/50 hover:text-cyan"
                    >
                      <Phone className="h-3 w-3" /> {request.phone}
                    </a>
                    {phoneDigits.length >= 8 && (
                      <a
                        href={whatsappHref(
                          phoneDigits,
                          `Hello ${request.name}, about your product request ${request.reference} (${request.product}).`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border border-cyan/40 bg-cyan/5 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-cyan transition hover:bg-cyan/10"
                      >
                        <MessageCircle className="h-3 w-3" /> WhatsApp
                      </a>
                    )}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
