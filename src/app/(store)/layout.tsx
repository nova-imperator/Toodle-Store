import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/cart/WishlistProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MobileCartBar } from "@/components/cart/MobileCartBar";
import { CartToast } from "@/components/cart/CartToast";
import { getCurrentUser } from "@/server/auth/session";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { getActiveFestival } from "@/server/services/festival";
import { FESTIVALS } from "@/config/festivals";
import { Garland } from "@/components/festival/Garland";
import { FestivalLayer } from "@/components/festival/FestivalLayer";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, festival] = await Promise.all([getCurrentUser(), getActiveFestival()]);
  const userName = user ? (user.name?.split(" ")[0] ?? "there") : null;
  const userAvatar = user?.avatarUrl ?? null;

  return (
    <CartProvider>
      <WishlistProvider>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Suspense>
          <Header userName={userName} userAvatar={userAvatar} stripColor={festival ? FESTIVALS[festival].deep : undefined} />
        </Suspense>
        {festival && <Garland festival={FESTIVALS[festival]} />}
        <main id="main">{children}</main>
        <Footer />
        {festival && <FestivalLayer festival={festival} />}
        <CartDrawer />
        <MobileCartBar />
        <CartToast />
        <Suspense>
          <VisitTracker />
        </Suspense>
      </WishlistProvider>
    </CartProvider>
  );
}
