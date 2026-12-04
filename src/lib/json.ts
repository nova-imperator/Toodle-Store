/** Product highlights etc. are stored as JSON (MySQL has no list column): read them back as a string list. */
export function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}
