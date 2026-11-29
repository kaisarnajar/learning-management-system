import { describe, expect, it, vi } from "vitest";
import { isStaleConnectionError, pgAdapterFor, retryReadsOnStaleConnections } from "@/utils/prisma-client";

/** The pg pool settings and adapter options PrismaPg was given (private fields, read for the test). */
function settingsOf(url: string) {
  const adapter = pgAdapterFor(url) as unknown as { config: Record<string, unknown>; options?: { schema?: string } };
  return { config: adapter.config, schema: adapter.options?.schema };
}

describe("pgAdapterFor (Prisma 7 driver adapter)", () => {
  it("turns Prisma 6's pool parameters on the URL into pg pool settings", () => {
    const { config, schema } = settingsOf(
      "postgresql://u:p@ep-x-pooler.neon.tech/db?sslmode=require&connection_limit=1&pool_timeout=10&pgbouncer=true",
    );
    expect(config).toMatchObject({ max: 1, connectionTimeoutMillis: 10_000 });
    expect(config.connectionString).toBe("postgresql://u:p@ep-x-pooler.neon.tech/db?sslmode=require");
    expect(schema).toBeUndefined();
  });

  it("keeps a non-default schema and needs no parameters at all", () => {
    expect(settingsOf("postgresql://u:p@localhost:5432/db?schema=tenant").schema).toBe("tenant");
    const plain = settingsOf("postgresql://u:p@localhost:5432/db?schema=public");
    expect(plain.schema).toBeUndefined();
    expect(plain.config).toEqual({
      connectionString: "postgresql://u:p@localhost:5432/db",
      idleTimeoutMillis: 5_000,
      keepAlive: true,
    });
  });
});

function connectionError(message: string, code?: string): Error {
  return Object.assign(new Error(message), code ? { code } : {});
}

/** A stand-in for pg.Pool whose query() answers from [results] in turn. */
function fakePool(results: Array<Error | string>) {
  const query = vi.fn(async () => {
    const next = results.shift();
    if (next instanceof Error) throw next;
    return { rows: [next] };
  });
  const pool = { query } as unknown as Parameters<typeof retryReadsOnStaleConnections>[0];
  retryReadsOnStaleConnections(pool);
  return { pool, query };
}

const select = { text: 'SELECT "id" FROM "Course" WHERE "featuredOnHomepage" = $1', values: [true] };
const insert = { text: 'INSERT INTO "Course" ("id") VALUES ($1) RETURNING "id"', values: ["c1"] };

describe("retryReadsOnStaleConnections", () => {
  it("is installed on the pool Prisma queries through", async () => {
    // pg connects lazily: connect() builds the pool without opening a socket.
    const adapter = await pgAdapterFor("postgresql://u:p@127.0.0.1:1/db").connect();
    const pool = adapter.underlyingDriver();
    expect(pool.query.name).toBe("resilientQuery");
    await adapter.dispose();
  });

  it("sends a read again when its pooled connection was dead", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { pool, query } = fakePool([connectionError("Connection terminated unexpectedly"), "ok"]);
    await expect(pool.query(select)).resolves.toEqual({ rows: ["ok"] });
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("gives up after two retries", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const reset = connectionError("read ECONNRESET", "ECONNRESET");
    const { pool, query } = fakePool([reset, reset, reset, "never"]);
    await expect(pool.query(select)).rejects.toBe(reset);
    expect(query).toHaveBeenCalledTimes(3);
  });

  it("never sends a write again: it may already have been applied", async () => {
    const error = connectionError("Connection terminated unexpectedly");
    const { pool, query } = fakePool([error, "never"]);
    await expect(pool.query(insert)).rejects.toBe(error);
    expect(query).toHaveBeenCalledTimes(1);
  });

  it("does not retry ordinary query errors", async () => {
    const error = connectionError('relation "Course" does not exist', "42P01");
    const { pool, query } = fakePool([error, "never"]);
    await expect(pool.query(select)).rejects.toBe(error);
    expect(query).toHaveBeenCalledTimes(1);
  });
});

describe("isStaleConnectionError", () => {
  it("recognises dead and server-closed connections", () => {
    expect(isStaleConnectionError(connectionError("Connection terminated unexpectedly"))).toBe(true);
    expect(isStaleConnectionError(connectionError("Client has encountered a connection error and is not queryable"))).toBe(true);
    expect(isStaleConnectionError(connectionError("write EPIPE", "EPIPE"))).toBe(true);
    expect(isStaleConnectionError(connectionError("terminating connection due to administrator command", "57P01"))).toBe(true);
  });

  it("does not treat a full pool or a query error as a dead connection", () => {
    expect(isStaleConnectionError(connectionError("timeout exceeded when trying to connect"))).toBe(false);
    expect(isStaleConnectionError(connectionError("duplicate key value", "23505"))).toBe(false);
    expect(isStaleConnectionError("Connection terminated unexpectedly")).toBe(false);
  });
});
