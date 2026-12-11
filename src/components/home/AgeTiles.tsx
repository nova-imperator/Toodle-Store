import Image from "next/image";
import Link from "next/link";
import { AGE_GROUPS } from "@/config/catalogue";
import styles from "./AgeTiles.module.css";

/** Each tile: a real photo of children that age on the left (Pexels, free licence), the age and a toy on the right. */
export function AgeTiles() {
  return (
    <ul className={styles.row}>
      {AGE_GROUPS.map((a) => (
        <li key={a.slug}>
          <Link href={`/age/${a.slug}`} className={styles.tile} data-color={a.color}>
            <Image src={`/images/ages/kids/${a.slug}-group.webp`} alt="" width={576} height={800} className={styles.kids} sizes="160px" />
            <span className={styles.text}>
              <span className={styles.num}>{a.short}</span>
              <span className={styles.unit}>years</span>
            </span>
            <Image src={`/images/ages/${a.slug}.webp`} alt="" width={400} height={400} className={styles.art} sizes="100px" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
