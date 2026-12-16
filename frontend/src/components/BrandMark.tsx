import React from "react";

export function FieldGearLogo({
  variant = "dark",
  showTagline = false,
  className = "",
}: {
  variant?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
}) {
  const fg = variant === "light" ? "#FFFFFF" : "#0B0B0C";
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="3" y="3" width="34" height="34" stroke={fg} strokeWidth="4.5" />
        <rect x="11" y="11" width="18" height="18" stroke="#FF4B1F" strokeWidth="3.5" />
        <rect x="17" y="17" width="6" height="6" fill={fg} />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-heading text-lg font-black tracking-[0.06em] uppercase" style={{ color: fg }}>
          FIELD
        </span>
        <span className="font-heading text-sm font-black tracking-[0.14em] uppercase -mt-0.5" style={{ color: fg }}>
          GEAR
        </span>
        {showTagline && (
          <span className="text-[10px] font-bold tracking-[0.22em] text-fg-orange uppercase mt-0.5">
            Forever Win
          </span>
        )}
      </div>
    </div>
  );
}

export function WorldwideShippingBadge({
  text = "WORLDWIDE SHIPPING",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${className}`}
      title={text}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
      <span className="whitespace-nowrap">{text}</span>
    </div>
  );
}
