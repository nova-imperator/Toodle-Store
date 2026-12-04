// Production build: generate the Prisma client, apply migrations, set up an empty database (categories,
// banners, admin, imported products), then build Next.js.
// Database: MySQL on the owner's GoDaddy hosting (since 4 Dec 2026), set as TOODLE_DATABASE_URL in Vercel.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Local builds read .env; on Vercel the variables come from the project settings.
if (existsSync(".env")) process.loadEnvFile(".env");

const isMysql = (v) => /^mysql:\/\//.test(v ?? "");
// Old Postgres variables from earlier Vercel integrations (Prisma, Neon) are ignored on purpose.
const source = ["TOODLE_DATABASE_URL", "DATABASE_URL", ...Object.keys(process.env).filter((k) => /DATABASE_URL$/.test(k))].find((k) => isMysql(process.env[k]));

if (!source) {
  // Names only, never values, so the log shows what is available.
  const related = Object.keys(process.env).filter((k) => /DATABASE|POSTGRES|PRISMA|NEON|MYSQL/i.test(k));
  console.error(`\nDatabase-related variables visible to this build: ${related.length ? related.join(", ") : "none"}`);
  console.error(
    "\n✖ No MySQL connection string found. Set TOODLE_DATABASE_URL (mysql://user:password@host:3306/database)\n" +
      "  in Vercel → Settings → Environment Variables, then redeploy. Locally: put DATABASE_URL in .env.\n",
  );
  process.exit(1);
}
if (source !== "DATABASE_URL") console.log(`Using ${source} as DATABASE_URL`);

const withTimeout = (url) => (/[?&]connect_timeout=/.test(url) ? url : `${url}${url.includes("?") ? "&" : "?"}connect_timeout=20`);
process.env.DATABASE_URL = withTimeout(process.env[source]);
process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;
function run(cmd, { attempts = 1 } = {}) {
  for (let i = 1; i <= attempts; i++) {
    console.log(`\n▶ ${cmd}${attempts > 1 ? ` (attempt ${i}/${attempts})` : ""}`);
    const { status } = spawnSync(cmd, { stdio: "inherit", shell: true, env: process.env });
    if (status === 0) return;
    if (i < attempts) spawnSync(process.execPath, ["-e", "setTimeout(() => {}, 10000)"]);
    else process.exit(status ?? 1);
  }
}

run("npx prisma generate");
run("npx prisma migrate deploy", { attempts: 3 });
run("npx tsx prisma/seed.ts --if-empty", { attempts: 2 });
run("npx tsx prisma/remove-sample-products.ts", { attempts: 2 });
run("npx tsx prisma/sync-imported.ts", { attempts: 2 });
run("npx tsx prisma/sync-test-product.ts", { attempts: 2 });
run("npx next build");
