/**
 * Brand identity for "outboardmotorsandboatparts".
 *
 * A three-blade propeller badge (navy disc, white blades, signal-yellow hub)
 * beside a tight lowercase wordmark. Drawn as vectors so the mark stays crisp
 * from the 28px header lockup up to print, and so it can flip for dark
 * surfaces without a second asset.
 */

const NAVY = "#16324f";
const SIGNAL = "#FBB03B";

export function LogoMark({
  onDark = false,
  className = "h-7 w-7",
}: {
  onDark?: boolean;
  className?: string;
}) {
  const disc = onDark ? "#ffffff" : NAVY;
  const blades = onDark ? NAVY : "#ffffff";

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <circle cx="16" cy="16" r="16" fill={disc} />
      <g fill={blades}>
        <path d="M16 15.1c-3.1-2.7-3.4-7.6-.6-11.1 2.7 2.9 3.3 8 .6 11.1Z" />
        <path
          d="M16 15.1c-3.1-2.7-3.4-7.6-.6-11.1 2.7 2.9 3.3 8 .6 11.1Z"
          transform="rotate(120 16 16)"
        />
        <path
          d="M16 15.1c-3.1-2.7-3.4-7.6-.6-11.1 2.7 2.9 3.3 8 .6 11.1Z"
          transform="rotate(240 16 16)"
        />
      </g>
      <circle cx="16" cy="16" r="2.6" fill={SIGNAL} />
    </svg>
  );
}

export function Logo({
  compact = false,
  onDark = false,
}: {
  compact?: boolean;
  onDark?: boolean;
}) {
  return (
    <span
      className={`flex min-w-0 items-center gap-2 leading-none ${onDark ? "text-white" : "text-foreground"}`}
    >
      <LogoMark onDark={onDark} className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="whitespace-nowrap font-display text-[11px] font-bold leading-none tracking-[-0.03em] sm:text-[17px]">
          outboardmotorsandboatparts
        </span>
        {!compact && (
          <span className="mt-1 hidden items-center gap-1.5 sm:flex">
            <span aria-hidden="true" className="h-px w-4 shrink-0 bg-cyan/60" />
            <span className="whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.26em] text-muted-foreground sm:text-[9px]">
              New, Used &amp; Reconditioned Since 1970
            </span>
          </span>
        )}
      </span>
    </span>
  );
}
