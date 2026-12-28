/**
 * Marks public HTML pages cacheable on Vercel's CDN.
 *
 * Vercel only caches a Function response when it carries `s-maxage`, so
 * without this header every page view invoked the server function and queried
 * the database. The pages covered here render identical HTML for every visitor
 * (session state is resolved client-side in `useCurrentUserState`), so the CDN
 * may hold them briefly. Private routes and responses that set their own
 * caching policy or cookies are left untouched - see `scripts/http-cache.mjs`.
 */
import { pageCacheControl } from "../../scripts/http-cache.mjs";

interface CacheEvent {
  url: URL;
  req: { method: string };
}

const PRIVATE_PREFIXES = ["/me", "/studio", "/login", "/post", "/api", "/auth", "/__grok"];

export default async function cacheHeadersMiddleware(
  event: CacheEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const result = await next();
  if (!(result instanceof Response)) return result;
  const value = pageCacheControl({
    method: (event.req.method ?? "GET").toUpperCase(),
    pathname: event.url.pathname,
    status: result.status,
    contentType: result.headers.get("content-type"),
    cacheControl: result.headers.get("cache-control"),
    hasSetCookie: result.headers.has("set-cookie"),
    privatePrefixes: PRIVATE_PREFIXES,
  });
  if (!value) return result;
  const headers = new Headers(result.headers);
  headers.set("cache-control", value);
  return new Response(result.body, {
    status: result.status,
    statusText: result.statusText,
    headers,
  });
}
