-- Shared snapshot of the live ATS crawl (src/lib/server/live.ts).
-- One row per cache key. Serverless instances are ephemeral, so without this
-- every cold start re-fetched and re-mapped all twenty employer boards; cold
-- isolates now reuse the last snapshot (and write back after a refresh).
create table if not exists live_roles_cache (
  key text primary key,
  payload text not null,
  fetched_at_ms bigint not null
);
