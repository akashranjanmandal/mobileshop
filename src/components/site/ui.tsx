"use client";

import { useRef, type PointerEvent } from "react";
import { gsap, scrollToHash } from "./motion";

export function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type BtnProps = {
  children: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "light";
  type?: "button" | "submit";
  disabled?: boolean;
  external?: boolean;
  className?: string;
};

/** Pill button: bloom grows from where the pointer enters, label rolls, whole thing leans toward the cursor. */
export function Btn({ children, href, onClick, variant = "primary", type = "button", disabled, external, className = "" }: BtnProps) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
    gsap.to(el, { x: (x - r.width / 2) * 0.18, y: (y - r.height / 2) * 0.3, duration: 0.6, ease: "power3.out" });
  };
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
  const inner = (
    <>
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      <span className="dot">
        <Arrow />
      </span>
    </>
  );
  const props = { className: `btn btn-${variant} ${className}`, onPointerMove: move, onPointerEnter: move, onPointerLeave: leave };
  if (href) {
    const hash = href.startsWith("#");
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        {...props}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={(e) => {
          onClick?.();
          if (hash) {
            e.preventDefault();
            scrollToHash(href);
          }
        }}
      >
        {inner}
      </a>
    );
  }
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} disabled={disabled} onClick={onClick} {...props}>
      {inner}
    </button>
  );
}

/** Splits text into masked words for rise-in reveals. Words wrapped in *asterisks* get the dream gradient. */
export function Split({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className} aria-label={text.replace(/\*/g, "")}>
      {words.map((w, i) => {
        const em = /^\*.*\*[.,!?]?$/.test(w);
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} aria-hidden>
            <span className="mask">
              <span>{em ? <em>{clean}</em> : clean}</span>
            </span>{" "}
          </span>
        );
      })}
    </span>
  );
}

export function Logo({ name, light }: { name: string; light?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 font-medium tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <span className="relative grid size-8 place-items-center rounded-full border-[1.5px] border-current">
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-red shadow-[0_0_10px_var(--color-red)]" />
        <span className="size-2 rounded-full bg-blue" />
      </span>
      <span className="text-[1.05rem]">{name}</span>
    </span>
  );
}

