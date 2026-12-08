import Image from "next/image";
import Link from "next/link";
import styles from "./BudgetTiles.module.css";

const TILES = [
  { label: "Under ₹299", note: "Small smiles", href: "/shop?max=299", art: "budget-299", color: "yellow" },
  { label: "Under ₹499", note: "Pocket-money picks", href: "/shop?max=499", art: "budget-499", color: "red" },
  { label: "Under ₹999", note: "Great gifts", href: "/shop?max=999", art: "budget-999", color: "blue" },
  { label: "₹1,000 & up", note: "Big surprises", href: "/shop?min=1000", art: "budget-1000", color: "green" },
];

/** Price shortcuts with toy artwork. */
export function BudgetTiles() {
  return (
    <ul className={styles.grid}>
      {TILES.map((t) => (
        <li key={t.href}>
          <Link href={t.href} className={styles.tile} data-color={t.color}>
            <span className={styles.ribbon}>{t.label}</span>
            <span className={styles.note}>{t.note}</span>
            <Image src={`/images/deco/${t.art}.webp`} alt="" width={400} height={300} className={styles.art} sizes="(min-width: 900px) 280px, 45vw" />
          </Link>
        </li>
      ))}
    </ul>
  );
}