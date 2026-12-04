// Copies the whole store database to a new Postgres (owner moving from Prisma Postgres to free Neon, Dec 2026).
//
// 1. Put both connection strings in a file named .env.migrate in the project folder (git-ignored):
//      OLD_DATABASE_URL="postgres://…"   (current database, direct postgres:// URL)
//      NEW_DATABASE_URL="postgres://…"   (Neon, the *unpooled* / direct URL)
// 2. npx tsx scripts/copy-database.ts
//
// It creates the tables in the new database (prisma migrate deploy), refuses to run if the new database
// already has products (pass --force to override), copies every table in foreign-key order, then
// compares row counts. Values are never printed.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { Prisma, PrismaClient } from "@prisma/client";

if (existsSync(".env.migrate")) process.loadEnvFile(".env.migrate");
const OLD = process.env.OLD_DATABASE_URL;
const NEW = process.env.NEW_DATABASE_URL;
if (!OLD || !NEW || !/^postgres(ql)?:\/\//.test(OLD) || !/^postgres(ql)?:\/\//.test(NEW)) {
  console.error("Set OLD_DATABASE_URL and NEW_DATABASE_URL (postgres:// URLs) in .env.migrate first.");
  process.exit(1);
}
if (OLD === NEW) {
  console.error("OLD and NEW are the same database.");
  process.exit(1);
}

// Parents before children. Every model must be listed (checked below).
const ORDER = [
  "AdminUser", "Category", "AgeGroup", "Brand", "Coupon", "Banner", "Redirect", "MediaImage",
  "User", "Session", "OtpCode", "Address",
  "Product", "ProductCategory", "ProductAgeGroup", "ProductImage",
  "Cart", "CartItem", "WishlistItem", "Review",
  "Order", "OrderItem", "Payment", "Refund", "Shipment",
  "B2bEnquiry", "PageView",
] as const;

const allModels = Prisma.dmmf.datamodel.models.map((m) => m.name);
const missing = allModels.filter((m) => !ORDER.includes(m as (typeof ORDER)[number]));
if (missing.length) {
  console.error(`Add these models to ORDER in scripts/copy-database.ts: ${missing.join(", ")}`);
  process.exit(1);
}

const delegate = (client: PrismaClient, model: string) =>
  (client as unknown as Record<string, { findMany: (a: object) => Promise<object[]>; createMany: (a: object) => Promise<{ count: number }>; count: () => Promise<number> }>)[
    model.charAt(0).toLowerCase() + model.slice(1)
  ];

async function main() {
  console.log("1/3 Creating tables in the new database…");
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: NEW, DATABASE_URL_UNPOOLED: NEW } });

  const from = new PrismaClient({ datasourceUrl: OLD });
  const to = new PrismaClient({ datasourceUrl: NEW });
  try {
    if (!process.argv.includes("--force") && (await to.product.count()) > 0) {
      throw new Error("The new database already has products. Run with --force only if you're sure it can be overwritten.");
    }

    console.log("2/3 Copying data…");
    for (const model of ORDER) {
      let rows = await delegate(from, model).findMany({});
      // Categories can point at a parent category: parents first.
      if (model === "Category") rows = [...rows].sort((a, b) => Number(!!(a as { parentId?: string }).parentId) - Number(!!(b as { parentId?: string }).parentId));
      let copied = 0;
      const chunk = model === "MediaImage" ? 20 : 500;
      for (let i = 0; i < rows.length; i += chunk) {
        copied += (await delegate(to, model).createMany({ data: rows.slice(i, i + chunk), skipDuplicates: true })).count;
      }
      console.log(`   ${model.padEnd(16)} ${String(rows.length).padStart(6)} rows`);
    }

    console.log("3/3 Checking row counts…");
    let ok = true;
    for (const model of ORDER) {
      const [a, b] = await Promise.all([delegate(from, model).count(), delegate(to, model).count()]);
      if (a !== b) {
        ok = false;
        console.log(`   MISMATCH ${model}: old ${a}, new ${b}`);
      }
    }
    console.log(ok ? "Done: every table matches." : "Finished with mismatches (see above).");
  } finally {
    await Promise.all([from.$disconnect(), to.$disconnect()]);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
