# API Security & Robustness Fix Plan

> Generated from the API audit of `apps/web/app/api/`.  
> Scope: 22 route files, NextAuth (JWT) sessions, Prisma/PostgreSQL.

---

## How to read this document

| Priority | Label | Meaning |
|----------|-------|---------|
| **P0** | Critical | Exploitable now — auth bypass, data leak, or financial manipulation. Fix before any production deploy. |
| **P1** | Major | Significant risk or scalability issue. Fix in the first hardening sprint. |
| **P2** | Minor | Consistency, maintainability, or low-probability edge cases. |
| **P3** | Nice to have | DX, documentation, long-term hygiene. |

Each item includes: **loophole**, **affected routes**, **risk**, **fix**, **files**, and **effort** (S / M / L).

---

## Architecture context

- Middleware (`middleware.ts`) protects **page routes** only (`/customer/*`, `/owner/*`). It does **not** cover `/api/*`.
- Every API route must enforce its own auth. Today this is ad hoc and inconsistent.
- There is no shared auth helper, no role guard, and almost no Zod validation beyond registration.

**Foundation work (do first, unblocks everything else):**

| Task | Files | Effort |
|------|-------|--------|
| Create `lib/api-auth.ts` with `requireSession()`, `requireCustomer()`, `requireOwner()` | new file | S |
| Create `lib/api-errors.ts` with consistent `{ error: string }` + status helpers | new file | S |
| Fix session `id` to use `token.id` instead of `token.sub` | `app/api/auth/[...nextauth]/route.ts` | S |
| Remove credential logging | `app/api/auth/[...nextauth]/route.ts` | S |

---

## P0 — Critical (fix immediately)

### P0-1 · Unauthenticated shop update

| | |
|---|---|
| **Loophole** | Anyone can `PUT /api/shop/:id` and overwrite shop name, address, email, phone, hours, and coordinates. |
| **Route** | `PUT /api/shop/:id` |
| **File** | `app/api/shop/[id]/route.ts` |
| **Risk** | Account takeover of business presence; SEO/phishing via fake shop details; data destruction. |
| **Fix** | Require session. Verify `params.id === session.user.id` and `session.user.role === "business"`. Add Zod schema for body. |
| **Effort** | S |

---

### P0-2 · Unauthenticated logo upload

| | |
|---|---|
| **Loophole** | Anyone can upload files to Supabase storage and attach them to any shop via `PUT /api/shop/:id/logo`. |
| **Route** | `PUT /api/shop/:id/logo` |
| **File** | `app/api/shop/[id]/logo/route.ts` |
| **Risk** | Storage abuse, malware hosting, reputational damage (offensive images on legitimate shops). |
| **Fix** | Same owner auth as P0-1. Add file guards: max size (e.g. 2 MB), MIME whitelist (`image/jpeg`, `image/png`, `image/webp`), sanitize filename. |
| **Effort** | S |

---

### P0-3 · Unauthenticated service CRUD

| | |
|---|---|
| **Loophole** | `POST`, `PUT`, `DELETE` on `/api/services` have no auth. Any caller can create, modify, or delete services for any `shopId`. |
| **Route** | `POST /api/services`, `PUT /api/services`, `DELETE /api/services` |
| **File** | `app/api/services/route.ts` |
| **Risk** | Price manipulation, service deletion, catalog vandalism across all shops. |
| **Fix** | Require owner session. On every mutation, verify the target `shopId` (or service's `shopId`) belongs to `session.user.id` via `laundryShop.ownerId`. Apply `serviceSchema` from `lib/validation.ts`. On PUT, whitelist updatable fields (`name`, `category`, `price`, `unit`, `description`) — do not spread `...updates`. |
| **Effort** | M |

---

### P0-4 · Booking detail IDOR

| | |
|---|---|
| **Loophole** | `GET /api/bookings/customer/:id` checks session but not ownership. Any logged-in user can read any booking by ID. |
| **Route** | `GET /api/bookings/customer/:id` |
| **File** | `app/api/bookings/customer/[id]/route.ts` |
| **Risk** | Leak of customer PII (name, email), owner notes, payment status, order history. |
| **Fix** | After fetch, verify `booking.customerId === session.user.id`. Return 403 if not. Optionally also allow shop owner to view bookings for their shop (separate code path). |
| **Effort** | S |

---

### P0-5 · Notification spoofing

| | |
|---|---|
| **Loophole** | `POST /api/notification` accepts arbitrary `userId` in the body. Any authenticated user can inject notifications into any other user's inbox. |
| **Route** | `POST /api/notification` |
| **File** | `app/api/notification/route.ts` |
| **Risk** | Harassment, phishing messages inside the app, notification spam. |
| **Fix** | **Preferred:** delete the `POST` handler entirely and extract notification creation into a server-side helper (`lib/notifications.ts`) used by bookings/reviews/cancel routes. **Alternative:** restrict `userId` to `session.user.id` (but this doesn't match current server-side usage patterns). |
| **Effort** | S |

---

### P0-6 · Client-controlled booking prices

| | |
|---|---|
| **Loophole** | `POST /api/bookings` trusts client-supplied `total` and per-service `price`. No server-side recalculation against `Service` records. |
| **Route** | `POST /api/bookings` |
| **File** | `app/api/bookings/route.ts` |
| **Risk** | Customers can book at ₱0 or arbitrary amounts — direct revenue loss. |
| **Fix** | Fetch services by IDs from DB. Validate each `serviceId` belongs to `shopId`. Compute `total = Σ(dbPrice × quantity)`. Reject if client `total` differs (or ignore client total entirely). Add Zod schema for request body. |
| **Effort** | M |

---

### P0-7 · Registration returns password hash

| | |
|---|---|
| **Loophole** | `POST /api/registerUser` returns the full Prisma `user` object including the `password` field (bcrypt hash). |
| **Route** | `POST /api/registerUser` |
| **File** | `app/api/registerUser/route.ts` |
| **Risk** | Offline hash cracking; violates minimum data exposure principle. |
| **Fix** | Return `select: { id, firstName, lastName, email, role, createdAt }` — never include `password`. |
| **Effort** | S |

---

### P0-8 · Credentials logged on login

| | |
|---|---|
| **Loophole** | `console.log("CredentialsProvider authorize user:", credentials)` logs email + plaintext password on every login attempt. |
| **Route** | NextAuth `authorize` callback |
| **File** | `app/api/auth/[...nextauth]/route.ts` |
| **Risk** | Passwords in server logs (Vercel, Docker, PM2). Compliance violation. |
| **Fix** | Remove the log line entirely. |
| **Effort** | S |

---

## P1 — Major (first hardening sprint)

### P1-1 · No role enforcement on owner endpoints

| | |
|---|---|
| **Loophole** | Owner-only routes check session but not `role === "business"`. A customer session gets empty data or 404 today, but authorization intent is not enforced. |
| **Routes** | `GET/PATCH /api/bookings`, `GET /api/dashboard`, `GET /api/reports`, `GET /api/customers`, `GET /api/shopReviews` |
| **Files** | `bookings/route.ts`, `dashboard/route.ts`, `reports/route.ts`, `customers/route.ts`, `shopReviews/route.ts` |
| **Risk** | Defense-in-depth failure; future schema changes could expose owner data to customers. |
| **Fix** | Use `requireOwner()` from `lib/api-auth.ts` at the top of each handler. Return 403 for non-business roles. |
| **Effort** | S |

---

### P1-2 · No role enforcement on customer endpoints

| | |
|---|---|
| **Loophole** | Customer booking/review routes don't verify `role === "customer"`. A business account could create bookings or post reviews. |
| **Routes** | `POST /api/bookings`, `GET /api/bookings/customer`, `GET /api/bookings/customer/:id`, `PATCH /api/bookings/customer/:id/cancel`, `POST /api/review` |
| **Files** | `bookings/route.ts`, `bookings/customer/route.ts`, `bookings/customer/[id]/route.ts`, `bookings/customer/[id]/cancel/route.ts`, `review/route.ts` |
| **Risk** | Role confusion; business owners booking at competitor shops, etc. |
| **Fix** | Use `requireCustomer()` guard. |
| **Effort** | S |

---

### P1-3 · Unbounded list endpoints (no pagination)

| | |
|---|---|
| **Loophole** | List endpoints return all records with no `limit`, `cursor`, or `offset`. |
| **Routes** | See table below |
| **Risk** | Memory pressure, slow responses, DB load as data grows. |
| **Fix** | Add `?limit=` (default 20, max 100) and `?cursor=` (opaque ID or timestamp) to each list endpoint. Return `{ data, nextCursor }`. |

| Endpoint | File |
|----------|------|
| `GET /api/bookings` | `bookings/route.ts` |
| `GET /api/bookings/customer` | `bookings/customer/route.ts` |
| `GET /api/reports` | `reports/route.ts` |
| `GET /api/customers` | `customers/route.ts` |
| `GET /api/notification` | `notification/route.ts` |
| `GET /api/shop` | `shop/route.ts` |
| `GET /api/review?shopId=` | `review/route.ts` |

**Effort:** M (per endpoint S, total M)

---

### P1-4 · Missing input validation on write endpoints

| | |
|---|---|
| **Loophole** | Only `registerUser` uses Zod. All other writes use manual checks or none at all. |
| **Routes** | `updateUserInfo`, `services`, `bookings`, `shop PUT`, `review POST` |
| **Risk** | Invalid data in DB, type coercion bugs, unexpected field injection (especially `PUT /api/services` spreading `...updates`). |
| **Fix** | Add Zod schemas to `lib/validation.ts` and apply `safeParse` in each handler. Return structured `{ errors: [{ field, message }] }` on 400. |

| Schema to add | Used by |
|---------------|---------|
| `profileSchema` (exists) | `updateUserInfo` |
| `serviceSchema` (exists) | `services POST/PUT` |
| `shopSettingsSchema` (new) | `shop PUT` |
| `createBookingSchema` (new) | `bookings POST` |
| `updateBookingSchema` (new) | `bookings PATCH` |
| `createReviewSchema` (new) | `review POST` |

**Effort:** M

---

### P1-5 · Public PII in shop and review responses

| | |
|---|---|
| **Loophole** | Public endpoints return owner/customer emails and phone numbers. |
| **Routes** | `GET /api/shop`, `GET /api/shop/:id`, `GET /api/review?shopId=` |
| **Files** | `shop/route.ts`, `shop/[id]/route.ts`, `review/route.ts` |
| **Risk** | Email/phone harvesting, spam, privacy concern. |
| **Fix** | Strip `email` from owner/customer in public responses. Keep `shopPhone` / `shopEmail` on shop (business contact is intentional). Remove customer `email` from public review list. |
| **Effort** | S |

---

### P1-6 · Open abuse endpoints

| | |
|---|---|
| **Loophole** | Public endpoints with no rate limiting that probe or proxy external services. |
| **Routes** | `GET /api/geocode`, `GET /api/health`, `GET /api/test` |
| **Risk** | Nominatim ToS violation, DB load probing, info disclosure (user counts). |
| **Fix** | See sub-items below. |

| Sub-item | Fix | Effort |
|----------|-----|--------|
| **P1-6a** Geocode proxy | Require auth OR add IP rate limit. Fix malformed User-Agent header. Validate `lat`/`lng` ranges. | S |
| **P1-6b** Health check | Remove `users` count from public response, or restrict to internal/monitoring auth token. | S |
| **P1-6c** Test endpoint | Delete `app/api/test/route.ts` or gate behind `NODE_ENV === "development"`. | S |

---

### P1-7 · Confusing shop route ID semantics

| | |
|---|---|
| **Loophole** | `GET /api/shop/:id` uses **shop ID**; `PUT /api/shop/:id` uses **owner user ID**. Same path param, different meaning. |
| **Routes** | `GET /api/shop/:id`, `PUT /api/shop/:id`, `PUT /api/shop/:id/logo` |
| **Risk** | Developer error, harder to secure, client confusion. |
| **Fix** | **Option A (recommended):** Split into `GET /api/shop/:shopId` and `PUT /api/shop/me` (uses session, no ID in path). **Option B:** Rename to `PUT /api/shop/owner/:ownerId` and document clearly. Update `useShopUpdate.tsx` and `owner/profile/page.tsx`. |
| **Effort** | M |

---

### P1-8 · Owner booking PATCH trusts client total

| | |
|---|---|
| **Loophole** | Owner can set arbitrary `total` on `PATCH /api/bookings` without tying to recalculated service quantities × prices. |
| **Route** | `PATCH /api/bookings` |
| **File** | `app/api/bookings/route.ts` |
| **Risk** | Revenue manipulation (intentional or accidental). |
| **Fix** | When `services` array is provided, recalculate total server-side from `actualQuantity × service.price`. Only allow manual `total` override with explicit flag or remove client `total` entirely. |
| **Effort** | M |

---

### P1-9 · No booking status transition rules

| | |
|---|---|
| **Loophole** | `PATCH /api/bookings` accepts any status string. No valid transition graph (e.g. `COMPLETED → PENDING`). |
| **Route** | `PATCH /api/bookings` |
| **Risk** | Invalid state machine; completed orders re-opened; payment status inconsistencies. |
| **Fix** | Define allowed transitions: `PENDING → IN_PROGRESS → READY → COMPLETED`, any active → `CANCELLED`. Reject invalid transitions with 400. |
| **Effort** | S |

---

### P1-10 · Inconsistent auth identity (`email` vs `id`)

| | |
|---|---|
| **Loophole** | Routes look up users by `session.user.email` or `session.user.id` interchangeably. Session sets `id` from `token.sub`. |
| **Risk** | Fragile if auth provider changes; extra DB round-trip on every request when using email. |
| **Fix** | Standardize on `session.user.id` everywhere. Fix session callback: `session.user.id = token.id as string`. |
| **Effort** | M (touch ~12 route files) |

---

## P2 — Minor (consistency & edge cases)

### P2-1 · HTTP status code inconsistencies

| Issue | Current | Should be | File |
|-------|---------|-----------|------|
| Booking created | 200 | 201 | `bookings/route.ts` |
| Duplicate email on register | 400 | 409 | `registerUser/route.ts` |
| DELETE with JSON body | non-standard | Accept `?id=` query param as alternative | `services/route.ts` |

**Effort:** S

---

### P2-2 · Password policy mismatch

| | |
|---|---|
| **Loophole** | Login schema allows 6-char passwords; registration requires 8. |
| **Files** | `lib/validation.ts` |
| **Fix** | Align both to min 8 characters. |
| **Effort** | S |

---

### P2-3 · `updateUserInfo` missing validation & duplicate check

| | |
|---|---|
| **Loophole** | No Zod validation; no uniqueness check on `mobileNumber` change. |
| **File** | `app/api/updateUserInfo/route.ts` |
| **Fix** | Apply `profileSchema`. Check mobile uniqueness excluding current user. |
| **Effort** | S |

---

### P2-4 · No idempotency on booking creation

| | |
|---|---|
| **Loophole** | Retried `POST /api/bookings` creates duplicate orders. |
| **Fix** | Accept optional `Idempotency-Key` header; store in DB or cache; return existing booking on replay. |
| **Effort** | M |

---

### P2-5 · Status values are unvalidated strings

| | |
|---|---|
| **Loophole** | Booking `status` and `paymentStatus` are plain strings in DB and API with no enum at the boundary. |
| **Fix** | Add Zod enums in validation schemas. Consider Prisma enums in schema migration. |
| **Effort** | M |

---

### P2-6 · Inconsistent error response shapes

| | |
|---|---|
| **Loophole** | Mix of `{ error }`, `{ error, details }`, `{ ok: false, error }`, and raw arrays. |
| **Fix** | Standardize on `{ error: string, details?: string, errors?: FieldError[] }` via `lib/api-errors.ts`. |
| **Effort** | M |

---

### P2-7 · `GET /api/review` exposes internal booking status

| | |
|---|---|
| **Loophole** | Public review list includes `booking.status` and `booking.createdAt`. |
| **Fix** | Return only `{ id, createdAt }` for booking reference, or omit booking entirely. |
| **Effort** | S |

---

## P3 — Nice to have (long-term)

| # | Item | Effort |
|---|------|--------|
| P3-1 | Generate OpenAPI 3.1 spec from route handlers | L |
| P3-2 | Add API-level middleware matcher for `/api/*` (auth pre-check) | M |
| P3-3 | Rate limiting on `POST /api/registerUser` and auth routes | M |
| P3-4 | API versioning prefix (`/api/v1/...`) | L |
| P3-5 | Extract notification creation to `lib/notifications.ts` (supports P0-5) | S |
| P3-6 | Add request body size limits in `next.config.js` | S |
| P3-7 | Structured logging (no PII) with request IDs | M |

---

## Implementation phases

### Phase 0 — Foundation (Day 1)

```
[ ] Create lib/api-auth.ts       (requireSession, requireOwner, requireCustomer)
[ ] Create lib/api-errors.ts     (ApiError class, jsonError helper)
[ ] Fix session callback id      (token.id not token.sub)
[ ] Remove credential logging    (auth route)
[ ] Strip password from register response
```

### Phase 1 — Critical auth fixes (Day 1–2)

```
[ ] P0-1  Shop PUT auth + validation
[ ] P0-2  Logo upload auth + file guards
[ ] P0-3  Services CRUD auth + schema
[ ] P0-4  Booking detail IDOR fix
[ ] P0-5  Remove/restrict POST /api/notification
[ ] P0-6  Server-side booking price calculation
```

### Phase 2 — Authorization hardening (Day 2–3)

```
[ ] P1-1  requireOwner() on all owner endpoints
[ ] P1-2  requireCustomer() on all customer endpoints
[ ] P1-10 Standardize on session.user.id
[ ] P1-9   Booking status transition rules
[ ] P1-8   Owner PATCH total recalculation
```

### Phase 3 — Data exposure & abuse (Day 3–4)

```
[ ] P1-5  Strip PII from public shop/review responses
[ ] P1-6a Geocode rate limit + header fix
[ ] P1-6b Health check lockdown
[ ] P1-6c Delete or gate /api/test
[ ] P1-7  Normalize shop route ID semantics
```

### Phase 4 — Validation & pagination (Day 4–6)

```
[ ] P1-4  Zod schemas for all write endpoints
[ ] P1-3  Pagination on all list endpoints
[ ] P2-1  HTTP status code fixes
[ ] P2-2  Password policy alignment
[ ] P2-3  updateUserInfo validation
[ ] P2-6  Error shape standardization
```

### Phase 5 — Resilience (Day 6+)

```
[ ] P2-4  Booking idempotency
[ ] P2-5  Prisma enums for status fields
[ ] P3-*  Documentation, rate limiting, versioning
```

---

## Verification checklist

Run after each phase. Use curl or an API client with test accounts (one customer, one owner).

### Auth bypass tests

- [ ] `PUT /api/shop/{ownerId}` without cookie → **401**
- [ ] `PUT /api/shop/{otherOwnerId}` with owner cookie → **403**
- [ ] `POST /api/services` without cookie → **401**
- [ ] `POST /api/services` with customer cookie → **403**
- [ ] `DELETE /api/services` targeting another shop's service → **403**

### IDOR tests

- [ ] Customer A fetches Customer B's booking by ID → **403**
- [ ] `POST /api/notification` with another user's `userId` → **403** or **404** (handler removed)

### Financial integrity tests

- [ ] `POST /api/bookings` with `total: 0` → **400** (server rejects)
- [ ] `POST /api/bookings` with mismatched service prices → **400**
- [ ] `PATCH /api/bookings` with invalid status transition (e.g. `COMPLETED → PENDING`) → **400**

### Data leak tests

- [ ] `POST /api/registerUser` response has no `password` field
- [ ] `GET /api/shop` response has no owner `email` / `mobileNumber`
- [ ] `GET /api/review?shopId=` has no customer `email`
- [ ] Server logs contain no plaintext passwords after login

### Role tests

- [ ] Customer session on `GET /api/dashboard` → **403**
- [ ] Owner session on `POST /api/bookings` → **403**
- [ ] Owner session on `POST /api/review` → **403**

### Abuse tests

- [ ] `GET /api/test` in production → **404**
- [ ] `GET /api/health` does not expose user count (or requires auth)
- [ ] Rapid `GET /api/geocode` requests → rate limited

---

## Files touched (summary)

| File | Fixes |
|------|-------|
| `lib/api-auth.ts` | **New** — shared auth guards |
| `lib/api-errors.ts` | **New** — error helpers |
| `lib/validation.ts` | New schemas for shop, booking, review |
| `lib/notifications.ts` | **New** — internal notification helper |
| `app/api/auth/[...nextauth]/route.ts` | P0-8, P1-10 |
| `app/api/shop/[id]/route.ts` | P0-1, P1-7 |
| `app/api/shop/[id]/logo/route.ts` | P0-2 |
| `app/api/services/route.ts` | P0-3, P1-4 |
| `app/api/bookings/route.ts` | P0-6, P1-1, P1-2, P1-8, P1-9, P2-1 |
| `app/api/bookings/customer/[id]/route.ts` | P0-4, P1-2 |
| `app/api/bookings/customer/[id]/cancel/route.ts` | P1-2 |
| `app/api/bookings/customer/route.ts` | P1-2, P1-3 |
| `app/api/notification/route.ts` | P0-5, P1-3 |
| `app/api/registerUser/route.ts` | P0-7, P2-1 |
| `app/api/updateUserInfo/route.ts` | P1-4, P2-3 |
| `app/api/review/route.ts` | P1-2, P1-4, P1-5, P2-7 |
| `app/api/shop/route.ts` | P1-3, P1-5 |
| `app/api/dashboard/route.ts` | P1-1 |
| `app/api/reports/route.ts` | P1-1, P1-3 |
| `app/api/customers/route.ts` | P1-1, P1-3 |
| `app/api/shopReviews/route.ts` | P1-1 |
| `app/api/geocode/route.ts` | P1-6a |
| `app/api/health/route.ts` | P1-6b |
| `app/api/test/route.ts` | P1-6c (delete) |
| `hooks/useShopUpdate.tsx` | P1-7 (route change) |
| `app/(owner)/owner/profile/page.tsx` | P1-7 (logo route change) |

---

## Estimated total effort

| Phase | Items | Effort |
|-------|-------|--------|
| Phase 0 — Foundation | 5 | ~2 hours |
| Phase 1 — P0 critical | 6 | ~4 hours |
| Phase 2 — Auth hardening | 5 | ~3 hours |
| Phase 3 — Data exposure | 5 | ~3 hours |
| Phase 4 — Validation & pagination | 6 | ~6 hours |
| Phase 5 — Resilience | 3+ | ~4 hours |
| **Total** | **30 items** | **~22 hours** |
