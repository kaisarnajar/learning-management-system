import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "@prisma/client";

type PgPool = ReturnType<Awaited<ReturnType<PrismaPg["connect"]>>["underlyingDriver"]>;

/**
 * Idle pooled connections are closed after this long. Short, because on
 * Vercel (Fluid compute) an instance can be frozen between requests: a socket
 * left idle across a freeze may have been closed by the Neon pooler, or by
 * Neon suspending the compute, by the time the next request uses it.
 */
const IDLE_TIMEOUT_MS = 5_000;

/** How many more times a read is sent after it failed on a dead connection. */
const STALE_CONNECTION_RETRIES = 2;

const CONNECTION_LOST_MESSAGES = [
  "Connection terminated unexpectedly",
  "Client has encountered a connection error and is not queryable",
  "Client was closed and is not queryable",
];
const CONNECTION_LOST_CODES = new Set([
  "ECONNRESET",
  "EPIPE",
  "ETIMEDOUT",
  // Postgres: connection exceptions (class 08) and the server closing the
  // session (e.g. Neon suspending the compute: "terminating connection due to
  // administrator command").
  "08000",
  "08003",
  "08006",
  "57P01",
  "57P02",
  "57P03",
]);

/**
 * True when [error] means the connection the query ran on was already dead
 * (closed by the server or the network), so the query never ran and a fresh
 * connection can run it. Pool exhaustion ("timeout exceeded when trying to
 * connect") is deliberately not one: sending the query again would only queue
 * it again.
 */
export function isStaleConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = (error as { code?: unknown }).code;
  if (typeof code === "string" && CONNECTION_LOST_CODES.has(code)) return true;
  return CONNECTION_LOST_MESSAGES.includes(error.message);
}

/**
 * Only plain reads are sent again: a write whose connection died mid-flight
 * may have been applied already. (Statements inside a transaction run on a
 * checked-out client, not through pool.query, so they are never retried.)
 */
function isReadOnlyStatement(query: unknown): boolean {
  const text = typeof query === "string" ? query : (query as { text?: unknown } | null)?.text;
  return typeof text === "string" && /^\s*SELECT\b/i.test(text);
}

/**
 * Makes pool.query (which Prisma uses for every statement outside a
 * transaction) send a read again on a fresh connection when the pooled one
 * turned out to be dead. pg-pool drops the failed client, and by then the
 * other idle clients' sockets have reported their close too, so the retry
 * gets a new connection.
 */
export function retryReadsOnStaleConnections(pool: PgPool, retries = STALE_CONNECTION_RETRIES): void {
  const query = pool.query.bind(pool) as (...args: unknown[]) => Promise<unknown>;
  const resilientQuery = async (...args: unknown[]) => {
    // Callback-style calls are left alone (Prisma always uses the promise form).
    if (args.some((arg) => typeof arg === "function")) return query(...args);
    for (let attempt = 0; ; attempt++) {
      try {
        return await query(...args);
      } catch (error) {
        if (attempt >= retries || !isStaleConnectionError(error) || !isReadOnlyStatement(args[0])) throw error;
        console.warn(`[DB] Read failed on a dead pooled connection (${(error as Error).message}); retrying on a new one.`);
      }
    }
  };
  pool.query = resilientQuery as PgPool["query"];
}

/** PrismaPg whose pool sends reads again when a pooled connection was dead. */
class ResilientPrismaPg extends PrismaPg {
  override async connect() {
    const adapter = await super.connect();
    retryReadsOnStaleConnections(adapter.underlyingDriver());
    return adapter;
  }
}

/**
 * Builds a PrismaClient on the `pg` driver adapter (Prisma 7 connects through
 * a driver adapter; the URL is no longer read from schema.prisma). Used by
 * the app's singleton (utils/prisma.ts), the seeds, the data scripts and the
 * end-to-end helpers. Free of `server-only` so scripts can import it.
 *
 * Prisma 6 read pool settings from the URL; they keep working: the
 * Prisma-only parameters are taken off the URL and given to the pg pool:
 *  - connection_limit → pool size (`max`);
 *  - pool_timeout (seconds) → how long to wait for a connection;
 *  - connect_timeout (seconds) → how long to wait for the server;
 *  - schema → the Postgres schema queries use.
 * Other parameters (sslmode, …) are left for pg.
 *
 * Unlike Prisma 6's engine, pg-pool does not check a pooled connection before
 * handing it out, so the pool also closes idle connections sooner, keeps TCP
 * alive, logs connection errors, and sends a read again when its connection
 * was dead (retryReadsOnStaleConnections).
 */
export function pgAdapterFor(url: string): PrismaPg {
  const parsed = new URL(url);
  const take = (name: string) => {
    const value = parsed.searchParams.get(name);
    parsed.searchParams.delete(name);
    return value;
  };
  const seconds = (value: string | null) => (value && Number.isFinite(Number(value)) ? Number(value) * 1000 : undefined);

  const connectionLimit = take("connection_limit");
  const poolTimeout = seconds(take("pool_timeout"));
  const connectTimeout = seconds(take("connect_timeout"));
  const schema = take("schema") ?? undefined;
  take("pgbouncer"); // Prisma's own flag; the adapter does not use named prepared statements by default.

  return new ResilientPrismaPg(
    {
      connectionString: parsed.toString(),
      idleTimeoutMillis: IDLE_TIMEOUT_MS,
      keepAlive: true,
      ...(connectionLimit && Number(connectionLimit) > 0 ? { max: Number(connectionLimit) } : {}),
      // pg has one timeout for "get a connection" (from the pool or a new one).
      ...(poolTimeout ?? connectTimeout ? { connectionTimeoutMillis: poolTimeout ?? connectTimeout } : {}),
    },
    {
      ...(schema && schema !== "public" ? { schema } : {}),
      onPoolError: (error) => console.warn(`[DB] Idle pooled connection closed: ${error.message}`),
      onConnectionError: (error) => console.warn(`[DB] Connection error during a transaction: ${error.message}`),
    },
  );
}

/**
 * A client for [url] (default DATABASE_URL). Nothing connects until the first
 * query, so importing this without a URL (a build step, a unit test) is fine;
 * the query then fails as it did under Prisma 6.
 */
export function createPrismaClient(
  options: { url?: string; log?: Prisma.PrismaClientOptions["log"] } = {},
): PrismaClient {
  const url = options.url ?? process.env.DATABASE_URL;
  const adapter = url ? pgAdapterFor(url) : new PrismaPg({});
  return new PrismaClient({ adapter, ...(options.log ? { log: options.log } : {}) });
}
