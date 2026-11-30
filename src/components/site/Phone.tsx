import type { CSSProperties, ReactNode, Ref } from "react";

const SLICES = 9;

/** A solid CSS-3D phone: stacked slices make a real rounded edge when it turns. Size it with font-size. */
export function Phone({ accent = "#3a57ff", screen, className = "", ref }: { accent?: string; screen?: ReactNode; className?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={`phone ${className}`} style={{ "--accent": accent } as CSSProperties} aria-hidden>
      {Array.from({ length: SLICES }, (_, i) => (
        <div key={i} className="slice" style={{ transform: `translateZ(calc(var(--d) * ${(i / (SLICES - 1) - 0.5).toFixed(3)}))` }} />
      ))}
      <div className="back">
        <div className="cams">
          <span className="lens left-[0.55em] top-[0.55em]" />
          <span className="lens left-[0.55em] bottom-[0.55em]" />
          <span className="lens right-[0.55em] top-[2.05em]" />
          <span className="absolute bottom-[0.9em] right-[1.05em] size-[0.8em] rounded-full bg-[#fff6d6] shadow-[0_0_8px_#fff3c4]" />
        </div>
        <span className="absolute bottom-[3.5em] left-1/2 size-[2.4em] -translate-x-1/2 rounded-full border border-white/40" />
      </div>
      <div className="front" style={{ transform: "translateZ(calc(var(--d) / 2))" }}>
        <div className="screen">
          {screen ?? <Wallpaper />}
          <div className="island" />
        </div>
      </div>
    </div>
  );
}

export function Wallpaper({ title = "9:41", sub = "Monday, a good day" }: { title?: string; sub?: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1040]">
      <div className="absolute -left-1/3 top-[8%] h-[70%] w-[120%] rotate-[-18deg] rounded-full bg-[radial-gradient(closest-side,#3b5bff,transparent)] opacity-90 blur-[0.6em]" />
      <div className="absolute -right-1/3 bottom-[-5%] h-[60%] w-[110%] rotate-[24deg] rounded-full bg-[radial-gradient(closest-side,#ff2d55,transparent)] opacity-80 blur-[0.8em]" />
      <div className="absolute left-[10%] top-[38%] h-[30%] w-[90%] rounded-full bg-[radial-gradient(closest-side,#c3b5ff,transparent)] opacity-60 blur-[1em]" />
      <div className="relative pt-[3.4em] text-center text-white">
        <div className="text-[0.75em] font-medium opacity-80">{sub}</div>
        <div className="mt-[0.1em] font-[family-name:var(--font-serif)] text-[4.6em] leading-none tracking-tight">{title}</div>
      </div>
      <div className="absolute inset-x-[1.2em] bottom-[1.4em] flex justify-between">
        <span className="size-[2.6em] rounded-full bg-white/15 backdrop-blur" />
        <span className="size-[2.6em] rounded-full bg-white/15 backdrop-blur" />
      </div>
    </div>
  );
}
