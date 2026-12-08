import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/server/db";
import { isFestivalKey, type FestivalKey } from "@/config/festivals";

const KEY = "festival";
export const FESTIVAL_TAG = "festival";

/** Straight from the database (admin page). Null = normal look. */
export async function readFestival(): Promise<FestivalKey | null> {
  const row = await db.siteSetting.findUnique({ where: { key: KEY } });
  return isFestivalKey(row?.value) ? row.value : null;
}

const cached = unstable_cache(readFestival, ["festival-v1"], { revalidate: 3600, tags: [FESTIVAL_TAG] });

/** For the shop: cached, and a database problem only means no decorations, never a broken page. */
export async function getActiveFestival(): Promise<FestivalKey | null> {
  try {
    return await cached();
  } catch (e) {
    console.error("Festival setting unavailable", e);
    return null;
  }
}

export async function setFestival(festival: FestivalKey | null) {
  const value = festival ?? "none";
  await db.siteSetting.upsert({ where: { key: KEY }, update: { value }, create: { key: KEY, value } });
}