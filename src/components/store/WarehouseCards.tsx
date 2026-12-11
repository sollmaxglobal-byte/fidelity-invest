import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Warehouse } from "@/data/site";
import { useWarehouses } from "@/lib/site-content";
import { TechLabel } from "@/components/store/Brand";

export function WarehouseCard({ warehouse }: { warehouse: Warehouse }) {
  return (
    <article className="relative overflow-hidden border border-slate-200 bg-white p-5 transition hover:border-cyan/30 sm:p-6">
      <div className="blueprint-grid-fine pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <TechLabel>{warehouse.region}</TechLabel>
            <h3 className="mt-2 font-display text-2xl leading-none">
              {warehouse.country} warehouse
            </h3>
          </div>
          <span className="border border-cyan/30 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
            {warehouse.code}
          </span>
        </div>

        <p className="mt-4 flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan/70" />
          <span>{warehouse.address}</span>
        </p>

        <a
          href={warehouse.phoneHref}
          className="mt-2.5 flex items-center gap-2.5 text-[13px] text-slate-700 transition hover:text-cyan"
        >
          <Phone className="h-4 w-4 shrink-0 text-cyan/70" />
          <span className="font-mono tracking-[0.04em]">{warehouse.phone}</span>
        </a>

        <div className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4 sm:flex-row">
          <a
            href={warehouse.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 border border-cyan/40 bg-cyan/5 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan transition hover:border-cyan hover:bg-cyan/10"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Chat on WhatsApp
          </a>
          <a
            href={warehouse.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 border border-slate-300 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            Map <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
          Opens WhatsApp with a pre-filled message
        </p>
      </div>
    </article>
  );
}

export function WarehouseCards() {
  const warehouses = useWarehouses();
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {warehouses.map((warehouse) => (
        <WarehouseCard key={warehouse.id} warehouse={warehouse} />
      ))}
    </div>
  );
}
