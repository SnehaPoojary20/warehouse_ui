# Design notes

## 1. How I read the brief

The warehouse is a 5x5 grid (columns A-E, rows 1-5). A1 is the transfer point, where pallets enter and leave, and it never stores a pallet. The other 24 locations each hold at most one pallet. Operations complete immediately; there is no hardware or animation.

- **Load** = a pallet is created at A1 and the shuttle moves it to a chosen free storage location. Because operations are instant, I record only the end state: the pallet in its location.
- **Unload** = the pallet returns to A1 and leaves warehouse stock. A1 is never occupied afterwards, so no separate "clear tray" step exists.
- **Shuttle** = one row in the database that is displayed (identifier, status, battery %). It is not simulated.

## 2. Architecture

```
React + TypeScript (Vite)  --HTTPS/JSON-->  Django REST Framework  -->  SQLite (local) / PostgreSQL (hosted)
   Vercel                                      Render
```

- **API repo:** Django 6 + DRF. Apps: `warehouse_api` (settings, health) and `warehouse` (models, services, views, permissions).
- **UI repo:** React 19 + TypeScript, axios, react-router, plain CSS. The occupancy chart is hand-drawn SVG, so it adds no chart library.
- **Configuration:** everything that varies between local, evaluator and hosted setups comes from environment variables (`SQLITE_PATH`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `DJANGO_ALLOWED_HOSTS`, `VITE_API_BASE_URL`, ...).
- **Code layout in the API:** views stay thin. Stock rules live in `services.py`, permissions in `permissions.py`, and error formatting in `exceptions.py`.

## 3. Data model

| Table | Purpose |
| --- | --- |
| User + `UserProfile` | Django's user plus one role: admin, auditor or technician |
| `Location` | 25 rows (A1-E5). A1 is flagged as the transfer point |
| `Pallet` | pallet number, barcode, product name, quantity, current location (nullable), loaded by, loaded at, unloaded at |
| `Shuttle` | identifier, status, battery percentage |
| `DailyOccupancy` | one row per day: occupied and free counts, used by the chart |

Key relationships and constraints:

- A pallet has a one-to-one link to its location, so the database itself prevents two pallets in one location.
- Pallet number and barcode must be unique **among pallets currently in the warehouse** (partial unique constraints where `unloaded_at` is null). Unloaded pallets are kept as history, so their numbers can be reused later.
- Unloading sets `location = NULL` and `unloaded_at`. The row is never deleted.

## 4. Authentication and permissions

- **Login:** `POST /api/auth/login/` returns a DRF token. The UI stores it and sends `Authorization: Token ...`. I chose tokens over cookies because the hosted UI and API are on different domains. Changing a user's role or password invalidates their old token, so they must log in again.
- **No self-registration:** the brief says the admin creates users, so there is no public sign-up. Admins create users, reset passwords, change roles and remove users.
- **Roles are stored lowercase in the database and exchanged as UPPERCASE in the API**, mapped in one place (`RoleField`).

| Capability | Admin | Auditor | Technician |
| --- | --- | --- | --- |
| View map, pallet details, shuttle | yes | yes | yes |
| Load / unload | yes | no | yes |
| Dashboard (counts, chart, pallet table) | yes | yes | no |
| User management | yes | no | no |

Every rule is enforced in the API by permission classes (`IsAdmin`, `IsAuditorOrAdmin`, `IsTechnicianOrAdmin`). The UI only hides what a role cannot use. A missing or invalid token gets 401, and a valid token with the wrong role gets 403.

## 5. Workflows and validation

**Load** (`POST /api/operations/load/`): the technician sends pallet number, barcode, product name, quantity and destination location. The API rejects the request when:
- the destination is A1, does not exist, or is already occupied;
- quantity is below 1 or not a whole number, or any text field is empty or too long;
- the pallet number or barcode is already in use by a pallet in the warehouse.

**Unload** (`POST /api/operations/unload/`): rejected when the location does not exist, is A1, or is empty.

**Concurrency:** both operations run in a database transaction and lock the location row (`select_for_update`). If two technicians load the same location at the same moment, one succeeds and the other receives a clear "already occupied" error. The unique constraints are a second safeguard.

**Errors:** a custom exception handler returns `{"detail": "<message>", "errors": {...}}`, so the UI can show one readable message and still map field errors.

**Admin safety:** An admin cannot delete or change the role of their own account.. 

## 6. Live updates and mobile

- The map polls `GET /api/warehouse/map/` every 4 seconds, so a change made in another session appears within the 5-second target. It also refreshes immediately after the user's own load or unload. Polling is simpler and more robust than websockets for this scope.
- Free locations are green with the text "free"; occupied ones are red with the text "occupied". A1 is labelled "Transfer point". Colour is never the only signal.
- Layout checked at a 375px viewport: the 5x5 grid keeps its shape on a phone, dialogs fit the screen, the navbar wraps, and tables scroll inside their own container.

## 7. What the dashboard chart means

Each of the last 7 days (UTC) shows two stacked values: **occupied** and **free** storage locations, which add up to 24.

- A past day's value is the **number of occupied locations at the end of that UTC day**.
- **Today's** value is calculated live from the current state.
- Every load or unload also updates today's `DailyOccupancy` row, so the stored history stays consistent with real operations.
- If a past day has no stored row, the chart **carries forward** the previous day's value, because the warehouse state does not change without an operation.
- `seed_demo` writes reproducible sample history for the 6 days before today, on a database with no pallets. Today's value is always live.

The dashboard also shows utilization percent, total units in stock, and a table of every pallet in storage (location, pallet number, barcode, product, quantity, loaded by, loaded at).

## 8. Deployment and reproducibility

- **Local:** SQLite at `SQLITE_PATH`. `python manage.py migrate --noinput` then `python manage.py seed_demo`.
- **Hosted:** Render web service with `build.sh` (install, collectstatic, migrate, seed_demo) and gunicorn; Render PostgreSQL via `DATABASE_URL`; UI on Vercel. Static files are served by WhiteNoise.
- **`seed_demo`** is idempotent. It creates or updates the three demo users from the `EVAL_*` environment variables and never deletes other data. It also creates the 25 locations, the shuttle and the sample history if they are missing.
- **`/health/`** is unauthenticated and is the readiness path in `evaluation.json`.
- **Tests:** Playwright end-to-end tests in the UI repo drive the real UI and API. The API repo has Django tests for authentication, permissions, validation and stock rules.

## 9. Trade-offs and deferred work

- Tokens live in `localStorage`, so an XSS bug could expose them. Cookies would avoid that but complicate the cross-domain hosted setup.
- Polling can lag by up to 4 seconds and adds steady load. The dashboard does not refresh itself.
- There is no audit screen of who unloaded what and when, even though the data is kept.
- Lists are not paginated, which is fine at this size.
- Occupancy "days" are UTC days, not the warehouse's local time.
- Tokens do not expire. A production system would add expiry and refresh.
- Free hosting: the API sleeps when idle (first request can take about a minute) and the free database can expire.
- Mobile layout was checked in a browser at 375px, not on physical devices.