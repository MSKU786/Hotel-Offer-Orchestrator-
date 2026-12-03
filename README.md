# Hotel Offer Orchestrator

Aggregates overlapping hotel offers from two mock suppliers, deduplicates by hotel
name, and returns the best-priced offer per hotel. The comparison is orchestrated
with [Temporal](https://temporal.io), the deduplicated list is cached in Redis, and
price filtering is performed inside Redis.

## Architecture

```
GET /api/hotels
      │
      ▼
Express route ──► starts Temporal workflow ──► aggregateHotelsWorkflow
                                                    │
                        ┌───────────────────────────┼───────────────────────────┐
                        ▼                           ▼                           ▼
             fetchSupplierHotels('A')   fetchSupplierHotels('B')          (parallel)
                        └───────────────┬───────────┘
                                        ▼
                                  dedupeHotels  (cheapest offer per name)
                                        ▼
                                  saveHotels    (Redis sorted set, score = price)
                                        ▼
                                  filterHotels  (ZRANGEBYSCORE min..max)
                                        ▼
                                  best offers ──► client
```

- **Suppliers** are mocked as HTTP endpoints inside the same service.
- **Temporal** calls both suppliers in parallel; if one is down the workflow still
  returns the other supplier's hotels.
- **Redis** stores the deduplicated list as a sorted set keyed by city, with the
  price as the score, so filtering by `minPrice`/`maxPrice` runs inside Redis.

## Project layout

```
src/
  config.ts              env-driven config
  logger.ts              pino logger
  types.ts               shared types
  server.ts              express app wiring
  index.ts               entry point (http server + temporal worker)
  routes/
    hotels.ts            GET /api/hotels
    suppliers.ts         GET /supplierA/hotels, GET /supplierB/hotels
    health.ts            GET /health
  suppliers/
    data.ts              static mock hotel data
    client.ts            fetch + health-ping supplier endpoints
  services/
    dedupe.ts            pure best-price selection
  redis/
    client.ts            redis connection
    hotelCache.ts        cache + price filtering
  temporal/
    activities.ts        fetch / dedupe / cache / filter activities
    workflows.ts         aggregateHotelsWorkflow
    worker.ts            temporal worker
    client.ts            temporal client
    retry.ts             connect-with-retry helper
```

## API

### `GET /api/hotels?city=delhi`
Returns the deduplicated best offer per hotel, cheapest first.

```json
[
  { "name": "Marriat", "price": 4800, "supplier": "Supplier B", "commissionPct": 18 },
  { "name": "Holtin",  "price": 5340, "supplier": "Supplier B", "commissionPct": 20 },
  { "name": "Radison", "price": 5900, "supplier": "Supplier A", "commissionPct": 13 },
  { "name": "Tajs",    "price": 7000, "supplier": "Supplier A", "commissionPct": 15 }
]
```

### `GET /api/hotels?city=delhi&minPrice=5000&maxPrice=6000`
Same list filtered by price range inside Redis.

### `GET /supplierA/hotels?city=delhi` and `GET /supplierB/hotels?city=delhi`
Mock supplier catalogs. Add `&down=true` to simulate the supplier being down (503).

### `GET /health`
Reports the health of both suppliers (bonus requirement).

```json
{ "status": "ok", "suppliers": { "supplierA": "up", "supplierB": "up" } }
```

## Run with Docker (recommended)

```bash
docker compose up --build
```

This starts PostgreSQL, Temporal, the Temporal UI, Redis, and the app.

- API:         http://localhost:3000
- Temporal UI: http://localhost:8080

Temporal takes ~30–60s to finish its first-time setup; the app retries the
connection automatically until Temporal is ready.

Try it:

```bash
curl "http://localhost:3000/api/hotels?city=delhi"
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=6000"
curl "http://localhost:3000/health"
```

## Run locally (without Docker)

Requires a local Temporal server and Redis.

```bash
# Temporal dev server (install the temporal CLI first)
temporal server start-dev

# Redis
docker run -p 6379:6379 redis:7-alpine

# App
npm install
npm run dev
```

## Configuration

| Variable             | Default                  | Description                          |
| -------------------- | ------------------------ | ------------------------------------ |
| `PORT`               | `3000`                   | HTTP port                            |
| `TEMPORAL_ADDRESS`   | `localhost:7233`         | Temporal frontend address            |
| `TEMPORAL_TASK_QUEUE`| `hotel-offers`           | Task queue name                      |
| `REDIS_URL`          | `redis://localhost:6379` | Redis connection string              |
| `SUPPLIER_BASE_URL`  | `http://localhost:<PORT>`| Base URL used to reach supplier mocks|
| `CACHE_TTL_SECONDS`  | `300`                    | Cache TTL for the deduped list       |
| `LOG_LEVEL`          | `info`                   | pino log level                       |
| `SUPPLIER_A_DOWN`    | unset                    | Set to `true` to force supplier A down |
| `SUPPLIER_B_DOWN`    | unset                    | Set to `true` to force supplier B down |

## Tests

```bash
npm test
```

Unit tests cover the dedupe/best-price logic and the supplier mock data.

## Postman

Import `postman_collection.json`. It includes requests for a valid city with
overlaps, a price-filtered query, a city with no results, a missing-city error,
the supplier mocks, a simulated supplier-down request, and the health check.
