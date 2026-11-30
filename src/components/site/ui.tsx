"use client";

import type { ReactNode } from "react";
import { LOGO_H, LOGO_MARK, LOGO_W } from "@/lib/logo";
import { scrollToHash } from "./motion";

/** Small pill (Autopilot-style). Label rolls on hover. Hash links scroll smoothly. */
export function Pill({ children, href, onClick, variant = "solid", external, type = "button", className = "" }: { children: string; href?: string; onClick?: () => void; variant?: "solid" | "ink" | "line" | "red"; external?: boolean; type?: "button" | "submit"; className?: string }) {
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

/** The TMS logo as vector art: sharp at any size. It takes the text colour (white on red, red on white). */
export function Mark({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} className={`w-auto ${className}`} role="img" aria-label="TMS — The Mobile Store">
      <path fill="currentColor" fillRule="evenodd" d={LOGO_MARK} />
      <text x="625" y="462" textAnchor="middle" textLength="860" lengthAdjust="spacingAndGlyphs" fill="currentColor" fontSize="92" fontWeight="600" style={{ fontFamily: "var(--font-host)" }}>
        The Mobile Store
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
