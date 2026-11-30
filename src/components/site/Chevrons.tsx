import { useId } from "react";

/** The nested chevrons from the left panel of the TMS card, as soft white light on red. */
export function Chevrons({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const band = (y: number, up: boolean, o: number) => {
    const t = up ? y : y + 180, b = up ? y + 180 : y;
    return <path key={`${y}${up}`} d={`M200 ${t} L390 ${b} L330 ${b} L200 ${t + (up ? 60 : -60)} L70 ${b} L10 ${b} Z`} fill={`url(#${id}${up ? "u" : "d"})`} opacity={o} />;
  };
  return (
    <svg viewBox="0 0 400 760" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {band(20, true, 1)}
      {band(130, true, 0.6)}
      {band(380, false, 0.6)}
      {band(490, false, 1)}
    </svg>
  );
}
