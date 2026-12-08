"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import styles from "./HeaderActions.module.css";

export function HeaderActions({ userName, userAvatar = null }: { userName: string | null; userAvatar?: string | null }) {
  const { cart, openDrawer, bump } = useCart();
  const { ids } = useWishlist();
  const count = cart?.totals.count ?? 0;

  return (
    <div className={styles.actions}>
      <Link href="/b2b" className={styles.b2b}>
        <Icon name="box" size={18} />
        <span className={styles.b2bLabel}>
          Bulk <span className={styles.wide}>/ B2B</span>
        </span>
      </Link>
      <Link href="/track-order" className={`${styles.track} ${styles.hideXs}`} aria-label="Track my order">
        <Icon name="truck" size={22} />
        <span className={styles.trackText}>Track order</span>
      </Link>
      <Link href="/account/wishlist" className={`${styles.icon} ${styles.hideSm}`} aria-label={`Wishlist, ${ids.size} saved`}>
        <Icon name="heart" />
        {ids.size > 0 && <span className={styles.dot}>{ids.size}</span>}
      </Link>
      <Link href={userName ? "/account" : "/login"} className={`${styles.icon} ${styles.hideSm}`} aria-label={userName ? `My account (${userName})` : "Log in"}>
        {userAvatar ? <Image src={userAvatar} alt="" width={32} height={32} className={styles.avatar} /> : <Icon name="user" />}
      </Link>
      <button type="button" className={styles.cart} onClick={openDrawer} aria-label={`Cart, ${count} items`} data-cart-target>
        <Icon name="cart" />
        {count > 0 && (
          <span key={bump} className={styles.badge}>
            {count}
          </span>
        )}
      </button>
    </div>
  );
}
