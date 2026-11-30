import { beforeEach, describe, expect, it, vi } from "vitest";

const cache = vi.hoisted(() => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/cache", () => ({
  unstable_cache: <T,>(fn: T) => fn,
  updateTag: cache.updateTag,
  revalidateTag: cache.revalidateTag,
}));

import { cachedPublic, PUBLIC_CONTENT_TAG, revalidatePublicContent, reviveDates } from "@/services/public-cache";

/** Unpublishing takes effect at once, not after one more stale read (review L19). */
describe("revalidatePublicContent", () => {
  beforeEach(() => vi.clearAllMocks());

  it("expires the public cache with updateTag inside a Server Action", () => {
    revalidatePublicContent();

    expect(cache.updateTag).toHaveBeenCalledWith(PUBLIC_CONTENT_TAG);
    expect(cache.revalidateTag).not.toHaveBeenCalled();
  });

  it("expires it with revalidateTag(tag, { expire: 0 }) where updateTag is not allowed (Route Handlers)", () => {
    cache.updateTag.mockImplementationOnce(() => {
      throw new Error("updateTag can only be called from within a Server Action.");
    });

    revalidatePublicContent();

    expect(cache.revalidateTag).toHaveBeenCalledWith(PUBLIC_CONTENT_TAG, { expire: 0 });
  });
});

describe("reviveDates", () => {
  it("restores ISO strings from a cached (JSON) entry to Dates", () => {
    const revived = reviveDates(JSON.parse(JSON.stringify({ posts: [{ createdAt: new Date("2026-11-30T11:28:39.000Z") }] })));

    expect(revived.posts[0].createdAt).toBeInstanceOf(Date);
    expect(revived.posts[0].createdAt.toISOString()).toBe("2026-11-30T11:28:39.000Z");
  });

  it("leaves real Dates from a fresh (cache-miss) result intact", () => {
    const createdAt = new Date("2026-11-30T11:28:39.000Z");
    const revived = reviveDates({ posts: [{ createdAt, answeredAt: null }] });

    expect(revived.posts[0].createdAt).toBe(createdAt);
    expect(revived.posts[0].answeredAt).toBeNull();
  });

  it("does not rebuild class instances such as Prisma Decimal", () => {
    class Decimal {
      constructor(private readonly value: string) {}
      toString() {
        return this.value;
      }
    }
    const price = new Decimal("499.00");

    expect(reviveDates({ price }).price).toBe(price);
  });

  it("cachedPublic returns formattable dates on a cache miss", async () => {
    const read = cachedPublic("test-miss", async () => [{ createdAt: new Date("2026-11-30T00:00:00.000Z") }]);
    const [row] = await read();

    expect(typeof row.createdAt.toLocaleDateString).toBe("function");
  });
});
