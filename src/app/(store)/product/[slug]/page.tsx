import type { Metadata } from "next";
import { pageSeo } from "@/lib/seo";
import Link from "next/link";
import { getProductBySlug } from "@/server/services/catalogue";
import { redirectOrNotFound } from "@/server/services/redirects";
import { BuyBox } from "@/components/product/BuyBox";
import { DeliveryCheck } from "@/components/product/DeliveryCheck";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { JsonLd } from "@/components/seo/JsonLd";
import { productLd } from "@/lib/structuredData";
import { SITE } from "@/config/site";
import { COD_FEE, FREE_SHIPPING_FROM, FREE_SHIPPING_LABEL, SHIPPING_FEE, isTestSku } from "@/config/shipping";
import { formatPaise } from "@/lib/money";
import { asStringList } from "@/lib/json";
import { EXCHANGE_POLICY } from "@/config/policy";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getProductBySlug((await params).slug);
  if (!data) return {};
  const { product } = data;
  const price = `₹${Math.round(product.salePrice / 100).toLocaleString("en-IN")}`;
  // Live-payment test products must never be indexed.
  if (isTestSku(product.sku)) return { title: product.name, robots: { index: false, follow: false } };
  return pageSeo({
    title: product.seoTitle ?? `${product.name} – Buy Online at ${price}`,
    description: product.seoDescription ?? product.description.replace(/\s+/g, " "),
    path: `/product/${product.slug}`,
    image: product.images[0]?.url,
    imageAlt: product.images[0]?.altText ?? product.name,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return redirectOrNotFound(`/product/${slug}`);
  const { product, related } = data;

  const primary = product.categories[0]?.category;
  const inStock = product.stockQty > 0;
  const reviews = product.reviews;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const faqs = [
    { q: "How long will delivery take?", a: `Most orders reach you in ${SITE.deliveryDays.min}–${SITE.deliveryDays.max} working days, anywhere in India.` },
    { q: "How much is delivery?", a: `Delivery is ${formatPaise(SHIPPING_FEE)} per order, and free when your order is ${formatPaise(FREE_SHIPPING_FROM)} or more.` },
    { q: "How can I pay?", a: `Online by UPI, debit or credit card, netbanking or wallet, through Razorpay's secure checkout. Or choose cash on delivery for ${formatPaise(COD_FEE)} extra: you pay that charge online to confirm the order, and the rest in cash when it arrives.` },
    { q: "Can I return or exchange this toy?", a: `If the toy arrives damaged, defective, wrong or with something missing, we replace, exchange or refund it. WhatsApp us within ${EXCHANGE_POLICY.reportWithinHours} hours of delivery with unboxing photos or video. Change of mind or a wrong size ordered isn't covered.` },
    { q: "Is it safe for my child?", a: product.safetyInfo ?? "Please follow the age guidance on this page." },
  ];

  return (
    <div className="container" data-color={primary?.color ?? "blue"}>
      <JsonLd
        data={productLd({
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          description: product.description,
          images: product.images.map((i) => i.url),
          brand: product.brand?.name ?? null,
          salePrice: product.salePrice,
          inStock,
          rating: { value: avg, count: reviews.length },
        })}
      />
      <Breadcrumbs
        items={[
          ...(primary ? [{ name: primary.name, path: `/category/${primary.slug}` }] : []),
          { name: product.name, path: `/product/${product.slug}` },
        ]}
      />

      <div className={styles.top}>
        <BuyBox productId={product.id} name={product.name} salePrice={product.salePrice} inStock={inStock} images={product.images} videoUrl={product.videoUrl}>
          {product.brand && (
            <Link href={`/brand/${product.brand.slug}`} className={styles.brand}>
              {product.brand.name}
            </Link>
          )}
          <h1 className={styles.title}>{product.name}</h1>
          {reviews.length > 0 && (
            <a href="#reviews" className={styles.rating}>
              <Stars rating={avg} /> {avg.toFixed(1)} ({reviews.length})
            </a>
          )}
          <div className={styles.ages}>
            {product.ageGroups.map(({ ageGroup }) => (
              <Link key={ageGroup.id} href={`/age/${ageGroup.slug}`} data-color={ageGroup.color} className={styles.age}>
                {ageGroup.name}
              </Link>
            ))}
          </div>
          <div>
            <Price mrp={product.mrp} sale={product.salePrice} size="lg" />
            <p className={styles.tax}>{FREE_SHIPPING_LABEL}</p>
          </div>
          <p className={inStock ? (product.stockQty <= 5 ? styles.low : styles.stock) : styles.out}>
            {inStock ? (product.stockQty <= 5 ? `Hurry, only ${product.stockQty} left` : "In stock, ready to ship") : "Sold out for now"}
          </p>
          {asStringList(product.highlights).length > 0 && (
            <ul className={styles.highlights}>
              {asStringList(product.highlights).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          <DeliveryCheck />
        </BuyBox>
      </div>

      <div className={styles.details}>
        <section aria-labelledby="about-h">
          <SectionHeading id="about-h" title="About this toy" />
          <div className={styles.desc}>
            {product.description.split(/\n{2,}/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <dl className={styles.specs}>
            {product.material && (
              <div>
                <dt>Material</dt>
                <dd>{product.material}</dd>
              </div>
            )}
            {product.dimensions && (
              <div>
                <dt>Size</dt>
                <dd>{product.dimensions}</dd>
              </div>
            )}
            <div>
              <dt>Age</dt>
              <dd>{product.ageGroups.map((a) => a.ageGroup.name).join(", ")}</dd>
            </div>
            {product.safetyInfo && (
              <div>
                <dt>Safety</dt>
                <dd>{product.safetyInfo}</dd>
              </div>
            )}
            <div>
              <dt>SKU</dt>
              <dd>{product.sku}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="faq-h">
          <SectionHeading id="faq-h" title="Questions parents ask" />
          <div className={styles.faqs}>
            {faqs.map((f) => (
              <details key={f.q} className={styles.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section id="reviews" className={styles.section} aria-labelledby="rev-h">
        <SectionHeading id="rev-h" title="Reviews" />
        {reviews.length === 0 ? (
          <p className={styles.noReviews}>No reviews yet. Bought this toy? You can review it from My Orders after delivery.</p>
        ) : (
          <ul className={styles.reviews}>
            {reviews.map((r) => (
              <li key={r.id}>
                <Stars rating={r.rating} />
                {r.comment && <p>{r.comment}</p>}
                <small>{r.user.name?.split(" ")[0] ?? "Verified buyer"}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      {related.length > 0 && (
        <section className={styles.section} aria-labelledby="rel-h">
          <SectionHeading id="rel-h" title="You might also like" />
          <ProductCarousel products={related} label="Related toys" />
        </section>
      )}
    </div>
  );
}
