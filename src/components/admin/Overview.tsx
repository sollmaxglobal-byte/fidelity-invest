import { useEffect, useState } from "react";
import { ArrowRight, CreditCard, DollarSign, Package, ShoppingCart } from "lucide-react";
import { TechLabel } from "@/components/store/Brand";
import { catalog } from "@/data/catalog";
import { engines } from "@/data/engines";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { isSetupMissing, loadGateways } from "@/lib/admin-store";

type AdminTab = "overview" | "products" | "orders" | "gateways" | "requests";

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  status: string;
  total: number;
  created_at: string;
};

const STATUS_TONE: Record<string, string> = {
  pending: "border-gold/50 bg-gold/10 text-gold",
  confirmed: "border-cyan/50 bg-cyan/10 text-cyan",
  processing: "border-cyan/40 bg-cyan/5 text-cyan",
  shipped: "border-slate-300 bg-slate-100 text-slate-800",
  completed: "border-slate-300 text-slate-600",
  cancelled: "border-signal/40 bg-signal/5 text-signal",
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function Overview({ onOpenTab }: { onOpenTab: (tab: AdminTab) => void }) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersReady, setOrdersReady] = useState(true);
  const [gatewayCount, setGatewayCount] = useState({ enabled: 0, total: 0 });

  useEffect(() => {
    let active = true;
    dbUntyped
      .from("orders")
      .select("id, order_number, customer_name, status, total, created_at")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }: { data: OrderRow[] | null; error: unknown }) => {
        if (!active) return;
        if (error) {
          setOrdersReady(false);
          return;
        }
        setOrders((data ?? []) as OrderRow[]);
      });

    loadGateways().then(({ rows }) => {
      if (!active) return;
      setGatewayCount({ enabled: rows.filter((row) => row.enabled).length, total: rows.length });
    });

    return () => {
      active = false;
    };
  }, []);

  const pending = orders.filter((order) => order.status === "pending").length;
  const revenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total ?? 0), 0);

  const stats = [
    {
      label: "Catalogue",
      value: (catalog.length + engines.length).toLocaleString("en-US"),
      hint: `${catalog.length.toLocaleString("en-US")} parts · ${engines.length} engines`,
      icon: Package,
      tab: "products" as AdminTab,
    },
    {
      label: "Orders",
      value: ordersReady ? orders.length.toLocaleString("en-US") : "—",
      hint: ordersReady ? `${pending} awaiting action` : "Orders table not set up",
      icon: ShoppingCart,
      tab: "orders" as AdminTab,
    },
    {
      label: "Revenue",
      value: ordersReady ? money(revenue) : "—",
      hint: ordersReady
        ? "Last 200 orders, cancellations excluded"
        : "Available once orders are stored",
      icon: DollarSign,
      tab: "orders" as AdminTab,
    },
    {
      label: "Gateways",
      value: `${gatewayCount.enabled}/${gatewayCount.total}`,
      hint: "Enabled at checkout",
      icon: CreditCard,
      tab: "gateways" as AdminTab,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onOpenTab(stat.tab)}
              className="group border border-slate-200 bg-white p-5 text-left transition hover:border-cyan/40 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-slate-300 transition group-hover:text-cyan" />
              </div>
              <p className="mt-3 font-display text-3xl text-slate-900">{stat.value}</p>
              <p className="mt-1 text-[11.5px] text-slate-500">{stat.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <TechLabel>Recent orders</TechLabel>
            <p className="mt-2 text-sm text-slate-500">
              The five newest checkouts. Manage statuses in the Orders tab.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab("orders")}
            className="btn-ghost inline-flex items-center gap-2"
          >
            Open orders <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {!ordersReady && (
          <p className="mt-4 border border-amber-300/40 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900">
            Orders cannot be stored yet — apply the store SQL in Supabase to start collecting
            checkouts.
          </p>
        )}

        {ordersReady && orders.length === 0 && (
          <p className="mt-4 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
            No orders yet. Checkout orders appear here as pending.
          </p>
        )}

        {ordersReady && orders.length > 0 && (
          <div className="mt-4 divide-y divide-slate-200 border border-slate-200">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-cyan">{order.order_number}</p>
                  <p className="truncate text-[13px] text-slate-700">{order.customer_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] text-slate-800">
                    {money(Number(order.total ?? 0))}
                  </span>
                  <span
                    className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                      STATUS_TONE[order.status] ?? "border-slate-300 text-slate-600"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            tab: "products" as AdminTab,
            title: "Products",
            body: "Search the catalogue, adjust prices and stock, export everything to CSV.",
          },
          {
            tab: "gateways" as AdminTab,
            title: "Payment gateways",
            body: "Turn manual gateways on or off and check the automatic crypto gateway.",
          },
          {
            tab: "requests" as AdminTab,
            title: "Part requests",
            body: "Buyers asking for a part the catalogue does not list.",
          },
        ].map((card) => (
          <button
            key={card.tab}
            type="button"
            onClick={() => onOpenTab(card.tab)}
            className="group border border-slate-200 bg-white p-5 text-left transition hover:border-cyan/40 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-800">
                {card.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-cyan" />
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">{card.body}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
