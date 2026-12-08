"use client";

import { usePathname } from "next/navigation";
import { FESTIVALS, type FestivalKey } from "@/config/festivals";
import { Particles } from "./Particles";
import styles from "./festival.module.css";

// Nothing moves over pages where people type or pay.
const QUIET = /^\/(cart|checkout|login|order|account|track-order)(\/|$)/;

/** Drifting decorations over the shop: two gentle passes per page, then they stop so shopping stays calm. */
export function FestivalLayer({ festival }: { festival: FestivalKey }) {
  const pathname = usePathname();
  if (QUIET.test(pathname)) return null;
  return (
    <div key={pathname} className={styles.layer} aria-hidden="true">
      <Particles festival={FESTIVALS[festival]} count={18} loops={2} />
    </div>
  );
}