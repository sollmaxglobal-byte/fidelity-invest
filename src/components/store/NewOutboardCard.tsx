import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  newOutboardBrandBySlug,
  newOutboardCategoryBySlug,
  type NewOutboardModel,
} from "@/data/newOutboards";

export function NewOutboardCard({ motor }: { motor: NewOutboardModel }) {
  const brand = newOutboardBrandBySlug(motor.brandSlug);
  const category = newOutboardCategoryBySlug(motor.category);
  const details = `New ${brand?.name ?? "outboard"} ${motor.model} — ${motor.hp} HP ${category?.label ?? ""} four-stroke. Please quote shaft length, controls, propeller and shipping.`;

  return (
    <article className="group flex flex-col overflow-hidden border border-slate-200 bg-white transition hover:border-cyan/40 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="relative aspect-[4/3] bg-slate-50 p-3">
        <img
          src={motor.image}
          alt={`New ${brand?.name} ${motor.model} ${motor.hp} HP outboard motor`}
          loading="lazy"
          className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-2 top-2 rounded bg-[#1d3557] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
          {motor.hp} HP
        </span>
      </div>
      <div className="flex flex-1 flex-col border-t border-slate-200 p-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
          {brand?.name}
        </span>
        <h3 className="mt-1 text-[14px] font-semibold leading-tight text-slate-900">
          {motor.model}
        </h3>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {motor.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-slate-200 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.06em] text-slate-500"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-[10px] uppercase tracking-[0.06em] text-slate-500">
            Price on request
          </span>
          <Link
            to="/product-request"
            search={{ type: "Outboard Motor", details }}
            className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-cyan"
          >
            Get quote <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
