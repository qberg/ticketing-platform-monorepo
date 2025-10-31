# Design Document: Dynamic Ticketing Platform

## Pricing Algorithm Implementation and Design Choices

The pricing engine combines three signals—time to event, recent demand, and remaining inventory—using configurable weights from environment variables. Rules for each signal are stored per-event in JSONB `pricingRules`. We convert rule multipliers to percentage adjustments, apply the configured weights, round the combined adjustment to whole basis points, and then clamp the computed price between a floor and ceiling to avoid extremes. The formula is:

`currentPrice = basePrice × (1 + weightedTime + weightedDemand + weightedInventory)`

Prices are recomputed on reads and during booking to reflect the latest demand. The implementation is deterministic for testability and includes unit tests that validate rule interactions, rounding behavior, and floor/ceiling enforcement.

## Concurrency Problem and Solution

To prevent overselling when multiple users target the same inventory, the booking flow runs inside a database transaction and locks the target event row with `FOR UPDATE`. Within the transaction we verify available capacity, aggregate recent bookings (last hour) as the demand signal, create the booking with an immutable price snapshot, and atomically update `bookedTickets` and `currentPrice`. When requested quantity exceeds availability, the API returns HTTP 409 (Conflict).

```sql
-- Simplified transactional flow
BEGIN;
SELECT * FROM events WHERE id = $1 FOR UPDATE;
-- check availability, compute price, insert booking, update event
COMMIT;
```

This achieves exactly-once capacity accounting with minimal architectural complexity and strong correctness under load.

## Monorepo Architecture Decisions

We use Turborepo to manage a small monorepo: `apps/api` (Express + TypeScript), `apps/web` (Next.js App Router), and `packages/database` (Drizzle ORM schema, migrations, and seed). This structure enables type sharing, consistent tooling (ESLint/TS), and fast local development via cached builds. Drizzle on PostgreSQL provides explicit schema and safe SQL while JSONB enables flexible, per-event pricing rules without frequent schema changes.

## Trade-offs Made

- Focused on pricing/concurrency; deferred full auth and real payments.
- Recompute prices on request rather than WebSockets for simplicity.
- No Redis cache; PostgreSQL performance is sufficient at this scale.

These choices reduce operational complexity while preserving clarity and correctness in the core flows.

## What We Would Improve With More Time

- Real-time updates via WebSockets or Server-Sent Events
- Admin UI for events and pricing rule management
- End-to-end tests across the web app
- Rate limiting and idempotency for booking requests
- Read/write split with pooling; small in-memory cache for hot events
- Payment integration (Stripe) and richer analytics/observability
