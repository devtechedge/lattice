/**
 * Cache-freshness decision for the live ATS crawl snapshot (see `live.ts`).
 *
 * Kept as a pure function so the TTL / stale-while-revalidate rules can be
 * unit-tested without network or a database.
 */
export type ListCacheState = "fresh" | "stale" | "refresh";

/**
 * Classify a crawl snapshot by age.
 *
 * - `fresh`: younger than the TTL - serve as-is.
 * - `stale`: inside the stale window - serve immediately and revalidate.
 * - `refresh`: missing or too old - wait for a new crawl.
 */
export function decideListCache(
  at: number | undefined,
  now: number,
  ttlMs: number,
  staleMs: number,
): ListCacheState {
  if (at === undefined || !Number.isFinite(at)) return "refresh";
  const age = now - at;
  if (age < ttlMs) return "fresh";
  if (age < staleMs) return "stale";
  return "refresh";
}
