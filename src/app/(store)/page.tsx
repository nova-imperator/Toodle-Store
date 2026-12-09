import type { Metadata } from "next";
import { getHomeData, getRecentReviews } from "@/server/services/catalogue";
import { pageSeo } from "@/lib/seo";
import { HeroSlider } from "@/components/home/HeroSlider";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { AgeTiles } from "@/components/home/AgeTiles";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { BrandStrip } from "@/components/home/BrandStrip";
import { GiftFinder } from "@/components/home/GiftFinder";
import { B2BStrip } from "@/components/home/B2BStrip";
import { TrustBar } from "@/components/home/TrustBar";
import { BudgetTiles } from "@/components/home/BudgetTiles";
import { Wave } from "@/components/ui/Wave";
import { IndiaOnlyNote } from "@/components/layout/IndiaOnlyNote";
import { Reviews } from "@/components/home/Reviews";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationLd, websiteLd } from "@/lib/structuredData";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageSeo({
  title: { absolute: "Toodle Store – Buy Toys Online in India" },
  description:
    "Shop toys online in India: educational, musical and remote control toys, dollhouses, soft toys and gifts. Pay online or cash on delivery, free delivery on orders above ₹999.",
  path: "/",
});

export default async function HomePage() {
  const [home, reviews] = await Promise.all([getHomeData(), getRecentReviews()]);

  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd()]} />
      <h1 className="visually-hidden">Toodle Store: buy toys online in India</h1>
      <HeroSlider slides={home.banners} />

      <div className={`container ${styles.trust}`}>
        <TrustBar />
        <IndiaOnlyNote />
      </div>

      {home.featured.length > 0 && (
        <section className={`container ${styles.section}`} aria-labelledby="feat-h">
          <SectionHeading id="feat-h" title="Featured toys" subtitle="Hand-picked by the Toodle team." />
          <ProductCarousel products={home.featured} label="Featured toys" />
        </section>
      )}

      {home.bestSellers.length > 0 && (
        <section className={`container ${styles.section}`} aria-labelledby="best-h">
          <SectionHeading id="best-h" title="Best sellers" action={{ label: "See all", href: "/shop?flag=best" }} />
          <ProductCarousel products={home.bestSellers} label="Best sellers" />
        </section>
      )}

      {/* "Deals of the week" hidden (owner, 28 Nov 2026): the Deal badge was removed from the admin, so it can't be managed.
      {home.deals.length > 0 && (
        <section className={`${styles.band} ${styles.section}`} aria-labelledby="deal-h">
          <div className="container">
            <SectionHeading id="deal-h" title="Deals of the week" subtitle="Big smiles, smaller prices." action={{ label: "All offers", href: "/shop?flag=deal" }} />
            <ProductCarousel products={home.deals} label="Deals" />
          </div>
        </section>
      )}
      */}

      <section className={`container ${styles.section}`} aria-labelledby="budget-h">
        <SectionHeading id="budget-h" title="Shop by budget" subtitle="Lovely toys at every price." />
        <BudgetTiles />
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="gift-h">
        <SectionHeading id="gift-h" title="Gift finder" subtitle="Two taps to the perfect birthday present." />
        <GiftFinder />
      </section>

      {home.newArrivals.length > 0 && (
        <section className={`container ${styles.section}`} aria-labelledby="new-h">
          <SectionHeading id="new-h" title="New arrivals" action={{ label: "See all", href: "/shop?flag=new" }} />
          <ProductCarousel products={home.newArrivals} label="New arrivals" />
        </section>
      )}

      {/* Category and age tiles sit below New arrivals so products come first (owner, 9 Dec 2026). */}
      <section className={`${styles.play} ${styles.section}`} aria-labelledby="cat-h">
        <Wave className={styles.playEdge} flip />
        <div className="container">
          <SectionHeading id="cat-h" title="Shop by category" subtitle="Eleven aisles of fun, all in one place." />
          <CategoryTiles categories={home.categories} />
        </div>
        <Wave className={styles.playEdge} />
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="age-h">
        <SectionHeading id="age-h" title="Shop by age" subtitle="The right toy for every stage." />
        <AgeTiles />
      </section>

      {home.brands.length > 0 && (
        <section className={`container ${styles.section}`} aria-labelledby="brand-h">
          <SectionHeading id="brand-h" title="Brands we stock" action={{ label: "All brands", href: "/brands" }} />
          <BrandStrip brands={home.brands} />
        </section>
      )}

      <div className={styles.section}>
        <B2BStrip />
      </div>

      <section className={`container ${styles.section}`} aria-labelledby="rev-h">
        <SectionHeading id="rev-h" title="From Toodle families" />
        <Reviews reviews={reviews} />
      </section>
    </>
  );
}
