import { Megaphone } from "lucide-react";
import { useSiteSettings } from "@/lib/site-content";

/** Thin strip above the header, driven by the announcement set in /admin. */
export function AnnouncementBar() {
  const settings = useSiteSettings();
  const text = (settings.announcement ?? "").trim();

  if (!settings.announcement_enabled || !text) return null;

  return (
    <div className="bg-[#0d1b2a] text-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-2 px-4 py-2 text-center lg:px-8">
        <Megaphone className="h-3.5 w-3.5 shrink-0 text-cyan" aria-hidden="true" />
        <p className="text-[11.5px] font-medium leading-snug sm:text-[12.5px]">{text}</p>
      </div>
    </div>
  );
}
