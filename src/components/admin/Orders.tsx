import { useCallback, useEffect, useState } from "react";
import { Mail, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { TechLabel } from "@/components/store/Brand";
import { warehouses, whatsappHref } from "@/data/site";

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "completed" | "cancelled";

type OrderItem = { id: string; name: string; sku: string; qty: number; price: number };

type Order = {
  id: string;
  order_number: string;
  transaction_ref: string;
  status: OrderStatus;
  customer_name: string;
  email: string;
  phone: string | null;
  country: string;
  country_code: string;
  warehouse: "au" | "us";
  whatsapp_number: string;
  address: string | null;
  city: string | null;
  region: string | null;
  postal_code: string | null;
  shipping_method: string;
  shipping_price: number;
  subtotal: number;
  total: number;
  currency: string;
  items: OrderItem[];
  payment_method?: string | null;
  created_at: string;
};

const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

const statusTone: Record<OrderStatus, string> = {
  pending: "border-gold/50 bg-gold/10 text-gold",
  confirmed: "border-cyan/50 bg-cyan/10 text-cyan",
  processing: "border-cyan/40 bg-cyan/5 text-cyan",
  shipped: "border-white/25 bg-white/5 text-white/80",
  completed: "border-white/20 text-white/60",
  cancelled: "border-signal/40 bg-signal/5 text-signal",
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

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: loadError } = await dbUntyped
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setLoading(false);
    if (loadError) {
      setError(loadError.message as string);
      return;
    }
    setError(null);
    setOrders((data ?? []) as Order[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(id: string, status: OrderStatus) {
    const previous = orders;
    setOrders((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
    const { error: updateError } = await dbUntyped.from("orders").update({ status }).eq("id", id);
    if (updateError) {
      setOrders(previous);
      toast.error("Could not update the order status.");
      return;
    }
    toast.success(`Order marked as ${status}.`);
  }

  const pendingCount = orders.filter((row) => row.status === "pending").length;

  return (
    <div className="mt-6 border border-white/10 bg-[#0c1218] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Orders</TechLabel>
          <p className="mt-2 text-sm text-white/50">
            Orders placed at checkout. Update the status as stock, freight and payment are
            confirmed.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <span className="border border-gold/50 bg-gold/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-gold">
              {pendingCount} pending
            </span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            className="btn-ghost inline-flex items-center gap-2"
            aria-label="Refresh orders"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load orders: {error}
        </p>
      )}

      {!error && loading && orders.length === 0 && (
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
          Loading orders…
        </p>
      )}

      {!error && !loading && orders.length === 0 && (
        <p className="mt-5 border border-white/10 bg-[#080c10] px-4 py-6 text-center text-[13px] text-white/45">
          No orders yet. Checkout orders appear here as pending.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {orders.map((order) => {
          const warehouse = warehouses.find((w) => w.id === order.warehouse) ?? warehouses[0];
          const phoneDigits = (order.phone ?? "").replace(/\D/g, "");
          const items = Array.isArray(order.items) ? order.items : [];
          return (
            <article key={order.id} className="border border-white/10 bg-[#080c10] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-cyan">{order.order_number}</span>
                    <span className="border border-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/45">
                      {warehouse.code}
                    </span>
                    {order.payment_method && (
                      <span className="border border-cyan/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-cyan/80">
                        {order.payment_method === "whatsapp"
                          ? "WhatsApp order"
                          : order.payment_method === "email"
                            ? "Email order"
                            : "Card"}
                      </span>
                    )}
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                      {formatDate(order.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl leading-tight">{order.customer_name}</h3>
                  <p className="mt-1 text-[12.5px] text-white/60">
                    {order.email}
                    {order.phone ? ` · ${order.phone}` : ""} · {order.country}
                  </p>
                  <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/35">
                    Transaction {order.transaction_ref}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${statusTone[order.status]}`}
                  >
                    {order.status}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => void updateStatus(order.id, e.target.value as OrderStatus)}
                    aria-label={`Status for ${order.order_number}`}
                    className="border border-white/15 bg-[#0c1218] px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/70 focus:outline-none"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status} className="bg-[#0a0e12]">
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 grid gap-3 border-t border-white/10 pt-3 text-[12px] leading-relaxed text-white/55 sm:grid-cols-2">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                    Delivery
                  </span>
                  <p className="mt-1">
                    {order.address}
                    <br />
                    {order.city}, {order.region} {order.postal_code}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                    {order.shipping_method}
                  </span>
                  <div className="mt-1 space-y-0.5 font-mono text-[11px]">
                    <p>Subtotal {formatUsd(order.subtotal)}</p>
                    <p>Freight {formatUsd(order.shipping_price)}</p>
                    <p className="text-white/80">
                      Total {formatUsd(order.total)} {order.currency}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1 border-t border-white/10 pt-3">
                {items.map((item, index) => (
                  <div
                    key={`${item.id}-${index}`}
                    className="flex justify-between gap-3 text-[12px]"
                  >
                    <span className="min-w-0 flex-1 text-white/60">
                      {item.name}{" "}
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30">
                        {item.sku} · Qty {item.qty}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-white/70">
                      {formatUsd(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`mailto:${order.email}?subject=${encodeURIComponent(
                    `Your order ${order.order_number}`,
                  )}`}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/70 transition hover:border-cyan/50 hover:text-cyan"
                >
                  <Mail className="h-3 w-3" /> {order.email}
                </a>
                {order.phone && (
                  <a
                    href={`tel:${order.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/70 transition hover:border-cyan/50 hover:text-cyan"
                  >
                    <Phone className="h-3 w-3" /> {order.phone}
                  </a>
                )}
                {phoneDigits.length >= 8 && (
                  <a
                    href={whatsappHref(
                      phoneDigits,
                      `Hello ${order.customer_name}, about your order ${order.order_number} (${order.transaction_ref}).`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-cyan/40 bg-cyan/5 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-cyan transition hover:bg-cyan/10"
                  >
                    <MessageCircle className="h-3 w-3" /> WhatsApp customer
                  </a>
                )}
                <span className="inline-flex items-center gap-1.5 border border-white/10 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                  <MessageCircle className="h-3 w-3" /> {warehouse.code} {order.whatsapp_number}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
