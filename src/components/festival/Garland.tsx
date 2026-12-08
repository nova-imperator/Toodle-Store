import type { Festival, Motif } from "@/config/festivals";
import styles from "./festival.module.css";

const SEGMENTS = 14; // enough for half of a very wide screen; extra ones are clipped
const STAR = "M0 -9 2.6 -3 9 -2.6 4 1.6 5.7 8 0 4.4 -5.7 8 -4 1.6 -9 -2.6 -2.6 -3Z";
const petals = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);

/** One hanging decoration, drawn around x=0 and hanging down from y=0. */
function MotifShape({ motif, color, accent }: { motif: Motif; color: string; accent: string }) {
  switch (motif) {
    case "bulb":
      return (
        <>
          <rect x="-3" y="0" width="6" height="5" rx="1" fill="#4f5b7a" />
          <path className={styles.glow} d="M0 5C7 8 7 17 0 23C-7 17 -7 8 0 5Z" fill={color} />
          <path d="M-2.5 10C-3.5 12 -3.5 14 -2.5 16" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity=".7" />
        </>
      );
    case "diya":
      return (
        <>
          <path d="M-12 14 0 0 12 14" stroke="#b98a2e" strokeWidth="1" fill="none" />
          <path className={styles.glow} d="M0 4C4 9 4 13 0 15C-4 13 -4 9 0 4Z" fill="#ffb300" />
          <path d="M-13 14H13C12 22 6 25 0 25S-12 22 -13 14Z" fill="#b4472a" />
          <path d="M-9 18H9" stroke="#ffd35c" strokeWidth="2" strokeDasharray="1 3.5" strokeLinecap="round" />
        </>
      );
    case "marigold":
      return (
        <g transform="translate(0 11)">
          {petals(10).map((a) => <circle key={a} cx="0" cy="-7.5" r="3.6" fill={color} transform={`rotate(${a})`} />)}
          {petals(7).map((a) => <circle key={a} cx="0" cy="-3.6" r="2.9" fill={accent} transform={`rotate(${a})`} />)}
          <circle r="2.6" fill={color} />
        </g>
      );
    case "crescent":
      return (
        <>
          <path d="M0 0V4" stroke="#b98a2e" />
          <path d="M4 4A11 11 0 1 0 10 20A9 9 0 1 1 4 4Z" fill={color} />
        </>
      );
    case "star":
      return (
        <>
          <path d="M0 0V5" stroke="#b98a2e" />
          <path className={styles.glow} d={STAR} transform="translate(0 13)" fill={color} />
        </>
      );
    case "lantern":
      return (
        <>
          <path d="M0 0V4M0 23V28" stroke="#b98a2e" strokeWidth="1.5" />
          <path d="M-5 7 0 3 5 7Z" fill="#b98a2e" />
          <path d="M-6 7H6L8 15 5 22H-5L-8 15Z" fill={accent} />
          <path className={styles.glow} d="M-3 10H3L4 15 2.5 19H-2.5L-4 15Z" fill="#ffe08a" />
        </>
      );
    case "flag":
      return <path d="M-15 -1Q0 3 15 -1L0 23Z" fill={color} stroke="rgba(29,43,83,.18)" strokeWidth="1" strokeLinejoin="round" />;
    case "rakhi":
      return (
        <g transform="translate(0 12)">
          <path d="M-24 -10Q-14 2 -8 0M24 -10Q14 2 8 0" stroke={accent} strokeWidth="2" fill="none" />
          {petals(8).map((a) => <ellipse key={a} cx="0" cy="-7.5" rx="3" ry="4.5" fill={color} transform={`rotate(${a})`} />)}
          <circle r="5.5" fill="#ffd35c" />
          <circle r="2.6" fill={accent} />
        </g>
      );
  }
}

function Half({ festival, side }: { festival: Festival; side: "left" | "right" }) {
  const { motifs } = festival;
  // The right side runs through the colours backwards, so a phone still shows saffron on one side and green on the other.
  const colors = side === "left" ? festival.colors : [...festival.colors].reverse();
  return (
    <div className={styles.half} data-side={side}>
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <svg key={i} viewBox="0 0 60 44" width="60" height="44" className={styles.segment}>
          <path d="M0 3Q30 13 60 3" stroke="#8a93ab" strokeWidth="1.5" fill="none" />
          <g transform="translate(30 8)">
            <g className={styles.sway} style={{ animationDelay: `${-(i % 5) * 0.8}s` }}>
              <MotifShape motif={motifs[i % motifs.length]} color={colors[i % colors.length]} accent={colors[(i + 1) % colors.length]} />
            </g>
          </g>
        </svg>
      ))}
    </div>
  );
}

/** Decorated strip with the greeting. Sits in the page under the header, so it never covers anything. */
export function Garland({ festival }: { festival: Festival }) {
  return (
    <div className={styles.garland}>
      <div className={styles.halfWrap} aria-hidden="true"><Half festival={festival} side="left" /></div>
      <p className={styles.greeting} style={{ color: festival.deep }}>{festival.greeting}</p>
      <div className={styles.halfWrap} aria-hidden="true"><Half festival={festival} side="right" /></div>
    </div>
  );
}