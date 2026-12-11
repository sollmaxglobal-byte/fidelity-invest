import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  CreditCard,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PackagePlus,
  Percent,
  Settings2,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/store/Brand";
import { ProductRequests } from "@/components/admin/ProductRequests";
import { Orders } from "@/components/admin/Orders";
import { Overview } from "@/components/admin/Overview";
import { Products } from "@/components/admin/Products";
import { Gateways } from "@/components/admin/Gateways";
import { SiteSettings } from "@/components/admin/SiteSettings";
import { Messages } from "@/components/admin/Messages";
import { Discounts } from "@/components/admin/Discounts";
import { CustomProducts } from "@/components/admin/CustomProducts";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Store admin — Outboard Motors & Boat Parts" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setIsAdmin(false);
      return;
    }
    let active = true;
    setCheckingRole(true);
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setIsAdmin(!!data);
        setCheckingRole(false);
      });
    return () => {
      active = false;
    };
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
        Checking session…
      </div>
    );
  }

  if (!session) return <AdminLogin />;

  if (checkingRole) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
        Verifying access…
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Not authorized</h1>
        <p className="mt-3 text-sm text-slate-600">
          This account does not have administrator access.
        </p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost mt-6">
          Sign out
        </button>
      </div>
    );
  }

  return <AdminWorkspace email={session.user.email ?? ""} />;
}

function AdminLogin() {
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) toast.error(error.message || "Unable to sign in.");
    else toast.success("Signed in.");
    setBusy(false);
  }

  return (
    <div className="blueprint-grid-fine flex min-h-dvh flex-col items-center justify-center bg-[#0d1b2a] px-4 py-12">
      <div className="w-full max-w-[380px]">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan/40 bg-cyan/10">
            <ShieldCheck className="h-5 w-5 text-cyan" />
          </span>
          <div className="mt-5">
            <Logo onDark />
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 rounded-xl bg-white p-6 shadow-2xl">
          <span className="tech-label">Store admin</span>
          <h1 className="mt-1.5 font-display text-2xl">Sign in</h1>
          <p className="mt-1.5 text-xs text-slate-500">Authorized personnel only.</p>

          <label className="mt-6 block">
            <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
              Email *
            </span>
            <input
              required
              name="email"
              type="email"
              autoComplete="username"
              className="field"
              placeholder="you@example.com"
            />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
              Password *
            </span>
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
              className="field"
              placeholder="••••••••"
            />
          </label>
          <button type="submit" disabled={busy} className="btn-signal mt-5 w-full">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center font-mono text-[9px] uppercase tracking-[0.22em] text-white/35">
          Restricted access · Outboard Motors & Boat Parts
        </p>
      </div>
    </div>
  );
}

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "products", label: "Catalogue", icon: Package },
  { id: "custom", label: "New products", icon: PackagePlus },
  { id: "discounts", label: "Discounts", icon: Percent },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "settings", label: "Site settings", icon: Settings2 },
  { id: "gateways", label: "Payment gateways", icon: CreditCard },
  { id: "requests", label: "Requests", icon: Inbox },
] as const;

type TabId = (typeof TABS)[number]["id"];

function AdminWorkspace({ email }: { email: string }) {
  const [tab, setTab] = useState<TabId>("overview");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="tech-label">Store admin</span>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,2.8rem)]">Control room</h1>
          <p className="mt-2 text-sm text-slate-500">Signed in as {email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" className="btn-ghost">
            <ExternalLink className="h-3.5 w-3.5" /> View store
          </Link>
          <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Admin sections" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="flex min-w-0 gap-2 overflow-x-auto border-b border-slate-200 pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:pb-0">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition lg:w-full ${
                    active
                      ? "border-cyan/40 bg-cyan/10 text-cyan"
                      : "border-transparent text-slate-500 hover:border-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        <section className="min-w-0">
          {tab === "overview" && <Overview onOpenTab={setTab} />}
          {tab === "orders" && <Orders />}
          {tab === "products" && <Products />}
          {tab === "custom" && <CustomProducts />}
          {tab === "discounts" && <Discounts />}
          {tab === "messages" && <Messages />}
          {tab === "settings" && <SiteSettings />}
          {tab === "gateways" && <Gateways />}
          {tab === "requests" && <ProductRequests />}
        </section>
      </div>
    </div>
  );
}
