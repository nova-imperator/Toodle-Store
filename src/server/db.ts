import "server-only";
import { PrismaClient } from "@prisma/client";

// The store's database is MySQL on the owner's GoDaddy hosting (since 4 Dec 2026). The connection string is
// TOODLE_DATABASE_URL (set by hand in Vercel), else any *DATABASE_URL holding a mysql:// address. Old
// Postgres variables left over from Vercel integrations are ignored. Same lookup as scripts/build.mjs.
const isMysql = (v?: string) => !!v && /^mysql:\/\//.test(v);
const key = ["TOODLE_DATABASE_URL", "DATABASE_URL", ...Object.keys(process.env).filter((k) => /DATABASE_URL$/.test(k))].find((k) => isMysql(process.env[k]));
if (key) process.env.DATABASE_URL = process.env[key];
process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;

// Shared hosting allows few connections at once: keep each function instance to 2 and wait up to 20 s.
if (process.env.DATABASE_URL && !/[?&]connection_limit=/.test(process.env.DATABASE_URL)) {
  const sep = process.env.DATABASE_URL.includes("?") ? "&" : "?";
  process.env.DATABASE_URL += `${sep}connect_timeout=20&pool_timeout=20${process.env.VERCEL ? "&connection_limit=2" : "&connection_limit=5"}`;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
