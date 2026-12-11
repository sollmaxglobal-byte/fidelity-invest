import { MessageCircle, Phone } from "lucide-react";
import { useWarehouses } from "@/lib/site-content";

export function PhoneChannels({
  className = "",
  textClassName = "text-[12.5px]",
}: {
  className?: string;
  textClassName?: string;
}) {
  const warehouses = useWarehouses();
  return (
    <div className={`space-y-1.5 ${className}`}>
      {warehouses.map((warehouse) => (
        <div key={warehouse.id} className="flex items-center gap-2">
          <span className="w-5 shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            {warehouse.code}
          </span>
          <a
            href={warehouse.phoneHref}
            className={`flex items-center gap-1.5 text-slate-700 transition hover:text-cyan ${textClassName}`}
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-cyan/70" />
            {warehouse.phone}
          </a>
          <a
            href={warehouse.whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`WhatsApp ${warehouse.country} at ${warehouse.whatsapp}`}
            title={`WhatsApp ${warehouse.country}`}
            className="text-cyan/70 transition hover:text-cyan"
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </a>
        </div>
      ))}
    </div>
  );
}
