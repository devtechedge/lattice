import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { decideListCache } from "./live-cache-state.ts";

const TTL = 10 * 60 * 1000;
const STALE = 60 * 60 * 1000;
const T0 = 1_000_000;

describe("decideListCache", () => {
  it("refreshes when there is no snapshot", () => {
    assert.equal(decideListCache(undefined, T0, TTL, STALE), "refresh");
  });

  it("treats a snapshot younger than the TTL as fresh", () => {
    assert.equal(decideListCache(T0, T0, TTL, STALE), "fresh");
    assert.equal(decideListCache(T0, T0 + TTL - 1, TTL, STALE), "fresh");
  });

  it("serves stale while revalidating between the TTL and the stale window", () => {
    assert.equal(decideListCache(T0, T0 + TTL, TTL, STALE), "stale");
    assert.equal(decideListCache(T0, T0 + STALE - 1, TTL, STALE), "stale");
  });

  it("refreshes once the snapshot is older than the stale window", () => {
    assert.equal(decideListCache(T0, T0 + STALE, TTL, STALE), "refresh");
    assert.equal(decideListCache(T0, T0 + STALE * 5, TTL, STALE), "refresh");
  });

  it("treats a non-finite timestamp as missing", () => {
    assert.equal(decideListCache(Number.NaN, T0, TTL, STALE), "refresh");
    assert.equal(decideListCache(Number.POSITIVE_INFINITY, T0, TTL, STALE), "refresh");
  });
});
