import type { CSSProperties } from "react";
import type { Festival, Particle } from "@/config/festivals";
import styles from "./festival.module.css";

function Shape({ kind, color }: { kind: Particle; color: string }) {
  switch (kind) {
    case "snowflake":
      return (
        <g stroke="#7db4ea" strokeWidth="1.6" strokeLinecap="round">
          {[0, 60, 120].map((a) => <path key={a} d="M0 -9V9M-2.5 -7 0 -4.5 2.5 -7M-2.5 7 0 4.5 2.5 7" fill="none" transform={`rotate(${a})`} />)}
        </g>
      );
    case "dot":
      return <circle r="4" fill={color} />;
    case "petal":
      return <path d="M0 -9C7 -4 6 5 0 9C-6 5 -7 -4 0 -9Z" fill={color} />;
    case "spark":
      return <path d="M0 -10Q1.2 -1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2 -10 0Q-1.2 -1.2 0 -10Z" fill={color} />;
    case "star":
      return <path d="M0 -9 2.6 -3 9 -2.6 4 1.6 5.7 8 0 4.4 -5.7 8 -4 1.6 -9 -2.6 -2.6 -3Z" fill={color} />;
    case "confetti":
      return <rect x="-3.5" y="-6" width="7" height="12" rx="1.5" fill={color} stroke="rgba(29,43,83,.15)" strokeWidth=".8" />;
    case "balloon":
      return (
        <>
          <path d="M0 6Q2 8 0 10T0 12" stroke="#8a93ab" strokeWidth=".7" fill="none" />
          <path d="M0 -11C8 -11 7 1 0 5C-7 1 -8 -11 0 -11Z" fill={color} />
          <path d="M-1.6 6.5 0 4.5 1.6 6.5Z" fill={color} />
          <path d="M-3 -7.5Q-4.5 -5.5 -4 -3" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity=".7" />
        </>
      );
    case "powder":
      return null; // drawn in CSS as a soft round cloud
  }
}

const SIZE: Record<Particle, number> = { snowflake: 20, dot: 12, petal: 18, spark: 18, star: 16, confetti: 18, balloon: 46, powder: 110 };

/**
 * Light drifting decorations. Positions come from the index (not Math.random) so server and browser match.
 * Fills its nearest positioned box; never takes clicks.
 */
export function Particles({ festival, count, loops }: { festival: Festival; count: number; loops: number | "infinite" }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const kind = festival.particles[i % festival.particles.length];
        // Plain snow would be red and green with the light colours, so snow dots stay ice blue.
        const color = kind === "dot" && festival.particles.includes("snowflake") ? "#a9cff3" : festival.colors[i % festival.colors.length];
        const size = Math.round(SIZE[kind] * (0.75 + ((i * 37) % 50) / 100));
        const style = {
          left: `${(i * 61.8 + 4) % 97}%`,
          width: size,
          height: size,
          animationDuration: `${11 + ((i * 7) % 8)}s`,
          animationDelay: `${((i * 2.3) % 11).toFixed(1)}s`,
          animationIterationCount: loops,
          "--drift": `${((i * 29) % 80) - 40}px`,
          "--turn": kind === "balloon" ? "6deg" : `${i % 2 ? 220 : -220}deg`,
          "--color": color,
        } as CSSProperties;
        return (
          <span key={i} className={styles.particle} data-kind={kind} style={style}>
            {kind !== "powder" && <svg viewBox="-12 -12 24 24" width="100%" height="100%"><Shape kind={kind} color={color} /></svg>}
          </span>
        );
      })}
    </>
  );
}