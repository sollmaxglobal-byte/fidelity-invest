import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { LogOut, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { TechLabel } from "@/components/store/Brand";
import { ProductRequests } from "@/components/admin/ProductRequests";
import { Orders } from "@/components/admin/Orders";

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

  return <AdminSettings email={session.user.email ?? ""} />;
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
    <div className="mx-auto max-w-md px-4 py-16 lg:py-24">
      <span className="tech-label">Store admin</span>
      <h1 className="mt-2 font-display text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-slate-600">
        Administrator access is required to manage the live chat widget.
      </p>

      <form onSubmit={onSubmit} className="mt-7 border border-slate-200 bg-white p-5">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
            Email *
          </span>
          <input
            required
            name="email"
            type="email"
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
            className="field"
            placeholder="••••••••"
          />
        </label>
        <button type="submit" disabled={busy} className="btn-signal mt-5 w-full">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function AdminSettings({ email }: { email: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="tech-label">Store admin</span>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,2.8rem)]">Settings</h1>
          <p className="mt-2 text-sm text-slate-500">Signed in as {email}</p>
        </div>
        <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost">
          <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
        </button>
      </div>

      <div className="mt-8 border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-cyan" />
          <TechLabel>Live chat — tawk.to</TechLabel>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
          The chat widget is built into the storefront and loads on every page.
        </p>
      </div>

      <Orders />
      <ProductRequests />
    </div>
  );
}
