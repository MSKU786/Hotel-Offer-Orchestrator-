# Approach & Notes

## Summary

A small Express + TypeScript service that aggregates hotel offers from two mock
suppliers, deduplicates by hotel name, and returns the cheapest offer per hotel.
The comparison is orchestrated by a Temporal workflow; the deduplicated result is
cached in Redis, and price filtering is executed inside Redis.

## Request flow

```
GET /api/hotels?city=delhi
   -> Express validates input and starts a Temporal workflow
   -> aggregateHotelsWorkflow:
        1. fetch Supplier A and Supplier B in parallel (activities)
        2. dedupe to the cheapest offer per name
        3. save the deduped list to Redis (sorted set)
        4. read back the list filtered by price range (inside Redis)
   -> workflow result returned to the client
```

## Key decisions

**Temporal as the orchestrator.** The supplier calls, dedupe, cache, and filter
are each activities. The workflow only coordinates them, so retries, timeouts, and
parallelism are declarative. Supplier fetches run with `Promise.all`; the HTTP
route starts the workflow and awaits its result synchronously, which keeps the API
contract a simple request/response.

**Dedupe is a pure function.** `selectBestOffers` has no I/O, so the core
comparison logic is trivially unit-tested and the activity is a thin wrapper. It
keeps the cheapest price per name (case-insensitive) and returns results sorted
ascending by price.

**Filtering "inside Redis".** The deduped list is stored as a Redis **sorted set**
keyed by city, with `price` as the score. Filtering is a single
`ZRANGEBYSCORE key min max`, so the range filter runs in Redis rather than in
application code. The workflow always caches and then reads back through this path
(defaulting the bounds to `-inf`/`+inf`), so the "saved in Redis" and "filter in
Redis" requirements are satisfied by the same mechanism.

**Resilience when a supplier is down.** Each supplier fetch is wrapped so a failure
resolves to an empty list. If only one supplier responds, its hotels are still
returned — matching the "if only one supplier returns a hotel, select that one"
requirement. Activities retry (max 2 attempts) before giving up.

**Suppliers as HTTP mocks in the same service.** The two mock endpoints return
static catalogs with deliberately overlapping names (Holtin, Radison, Oberio,
SeaView) so comparisons are meaningful. A `?down=true` query (or
`SUPPLIER_*_DOWN` env var) simulates an outage, which drives both the
supplier-down Postman request and the `/health` check.

## Trade-offs / assumptions

- **Single process.** The HTTP server and the Temporal worker run in one process
  for simplicity. In production they would be separate deployables so they scale
  and fail independently.
- **Synchronous workflow result.** The API waits for the workflow to finish. This
  is fine for this fast, short-lived flow; a long-running workflow would instead
  return a handle and expose a status endpoint.
- **Supplier base URL is self-referential.** Activities call the service's own
  mock endpoints over HTTP to mirror a real "call an external API" shape. A direct
  function call would be faster but less representative.
- **Static mock data.** Catalogs are hardcoded; prices are not randomized so the
  example response stays deterministic for review.

## Logging & error handling

- `pino` structured logging throughout, with `pino-http` for request logs.
- Activities log inputs/outputs and rethrow on failure so Temporal can retry.
- The API validates `city`, `minPrice`, and `maxPrice` and returns `400` on bad
  input; a catch-all error middleware returns `500` without leaking internals.
- `connectWithRetry` lets the worker and client wait out Temporal's slow first-time
  startup instead of crash-looping.

## Testing

Unit tests (`vitest`) cover the dedupe/best-price logic (overlap, single supplier,
case-insensitivity, sort order, empty input) and the supplier mock data (known
city, unknown city, overlap between suppliers). The Express layer (supplier
endpoints, down-simulation, health, 404) was verified by a local smoke run.

## What I'd add with more time

- Integration test spinning up Temporal + Redis (e.g. testcontainers).
- A `/metrics` endpoint and workflow-level tracing.
- Pagination and a configurable "best offer" strategy (e.g. net price after
  commission, not just sticker price).
- Separate worker and API deployments with health/readiness probes.
