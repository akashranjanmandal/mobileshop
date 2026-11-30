"use client";

import type { ReactNode } from "react";
import { scrollToHash } from "./motion";

/** Small pill (Autopilot-style). Label rolls on hover. Hash links scroll smoothly. */
export function Pill({ children, href, onClick, variant = "solid", external, type = "button", className = "" }: { children: string; href?: string; onClick?: () => void; variant?: "solid" | "ink" | "line"; external?: boolean; type?: "button" | "submit"; className?: string }) {
  const cls = `pill pill-${variant} ${className}`;
  const label = (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
  if (!href)
    return (
      <button type={type} onClick={onClick} className={cls}>
        {label}
      </button>
    );
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        onClick?.();
        if (href.startsWith("#")) {
          e.preventDefault();
          scrollToHash(href);
        }
      }}
    >
      {label}
    </a>
  );
}

/** TMS badge: red block, heavy slanted "tms" — after the logo on the store's card. */
export function Mark({ className = "", invert }: { className?: string; invert?: boolean }) {
  return (
    <svg viewBox="0 0 46 28" className={`h-7 w-auto ${className}`} role="img" aria-label="TMS">
      <rect width="46" height="28" rx="4" fill={invert ? "#fff" : "#e31e24"} />
      <text x="23" y="20" textAnchor="middle" fill={invert ? "#e31e24" : "#fff"} fontSize="17" fontWeight="800" fontStyle="italic" letterSpacing="-0.6" transform="skewX(-14) translate(5 0)" style={{ fontFamily: "var(--font-host)" }}>
        tms
      </text>
    </svg>
  );
}

/** Text split into masked lines that rise into place ([data-lines] is animated by Shell). */
export function Lines({ lines, className = "" }: { lines: ReactNode[]; className?: string }) {
  return (
    <span data-lines className={`block ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="line">
          <span>{l}</span>
        </span>
      ))}
    </span>
  );
}

export const wa = (num: string, text?: string) => `https://wa.me/${num.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const tel = (num: string) => `tel:${num.replace(/[^\d+]/g, "")}`;
