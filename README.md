# Warehouse Management System: UI

React + TypeScript (Vite) front end for the warehouse take-home. It talks to a Django REST Framework API.

| | |
| --- | --- |
| UI repository | https://github.com/SnehaPoojary20/warehouse_ui |
| API repository | https://github.com/SnehaPoojary20/warehouse-management-api (setup: [API README](https://github.com/SnehaPoojary20/warehouse-management-api/blob/main/README.md)) |
| Hosted UI | `https://warehouse-ui-eight.vercel.app` |
| Hosted API | `https://warehouse-management-api-1mb1.onrender.com` (health check: `/health/`) |

Design decisions, assumptions and trade-offs are in [DESIGN.md](DESIGN.md). How AI was used and checked is in [AI_USAGE.md](AI_USAGE.md).

> **Free hosting:** the hosted API and database are on free tiers. After inactivity the API sleeps, so the first request can take up to a minute. If login seems slow, wait and retry.

## What it does

The warehouse is a 5x5 grid (columns A-E, rows 1-5). A1 is the transfer point; the other 24 locations each hold one pallet.

| Role | Can do |
| --- | --- |
| **Everyone** (after login) | View the map, select a location to see pallet details, view shuttle status |
| **Technician** | Load and unload pallets |
| **Auditor** | Read-only dashboard: occupied/free counts, 7-day chart, pallets in storage |
| **Admin** | Everything above, plus create users, change roles, reset passwords, remove users |

- Free locations are green and occupied ones are red, and each cell also says "free" or "occupied" in text. A1 is shown as the transfer point.
- The map refreshes after your own actions and polls the API every 4 seconds, so changes from another session appear within 5 seconds.
- Access rules are enforced by the API as well as hidden in the UI.
- There is no self-registration: accounts are created by an admin.
- The layout works on phones (checked at a 375px width).

## Supported runtimes

- **Node.js** `^20.19.0` or `>=22.12.0` (required by Vite 8). Developed and tested on Node 22.
- **Python** 3.12+ for the API (see the API README).
- Playwright tests use **Chromium**.

## Run it locally

Start the API first (full details in the API README):

```bash
# in the API repo
pip install -r requirements.txt
export EVAL_ADMIN_USERNAME=demo_admin       EVAL_ADMIN_PASSWORD=<choose-a-password>
export EVAL_AUDITOR_USERNAME=demo_auditor   EVAL_AUDITOR_PASSWORD=<choose-a-password>
export EVAL_TECHNICIAN_USERNAME=demo_technician EVAL_TECHNICIAN_PASSWORD=<choose-a-password>
export CORS_ALLOWED_ORIGINS=http://127.0.0.1:5173
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

Then the UI:

```bash
# in this repo
npm install
API_BASE_URL=http://127.0.0.1:8000 npm start      # http://127.0.0.1:5173
npm run build                                     # production build into dist/
```

On Windows PowerShell, set variables with `$env:NAME="value"` instead of `export`.

### Environment variables (UI)

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API address the app calls | `http://127.0.0.1:8000` |
| `API_BASE_URL`, `REACT_APP_API_BASE_URL` | Accepted as alternatives; `vite.config.ts` maps them to `VITE_API_BASE_URL` | none |
| `HOST`, `PORT` | Dev server address for `npm start` | `127.0.0.1`, `5173` |

For hosted builds, set `VITE_API_BASE_URL` to the HTTPS API URL at build time. See `.env.example`.

## Tests

The Playwright suite drives the real UI and the real API in Chromium. Start both first (see above), then:

```bash
npx playwright install chromium     # once
npm test
```

Variables the tests read:

| Variable | Purpose |
| --- | --- |
| `UI_BASE_URL` or `BASE_URL` | Address of the running UI (default `http://127.0.0.1:5173`) |
| `API_BASE_URL` | Address of the running API, used for test data setup and cleanup |
| `EVAL_{ADMIN,AUDITOR,TECHNICIAN}_{USERNAME,PASSWORD}` | Demo accounts; must match what `seed_demo` created |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Where the full JSON report is written (default `playwright-report/results.json`) |

No passwords are stored in this repository. The tests fail with a clear message if the variables are missing.

### What the 21 tests cover

- **Auth:** login page, redirect when logged out, wrong password message, session surviving a reload, logout.
- **Map:** 25 locations with A1 as transfer point, text states, pallet details on selection, no horizontal scroll at 375px.
- **Load/unload:** full load then unload through the dialogs, duplicate barcode rejected, quantity below 1 rejected with a readable message.
- **Sync:** a change made by another session appears within 5 seconds.
- **Roles:** technician and auditor see only their own controls; the API itself returns 403 for an auditor loading or unloading, a technician reading the dashboard or user list, and 401 when not logged in; non-admins are sent away from the user page; an admin creates and removes a user.
- **Dashboard and shuttle:** counts match the API, the 7-day chart has seven bars, the pallet table matches the occupied count, the dashboard fits a phone screen, and all three roles can see the shuttle.

How data is prepared: the tests use the API to find a free location and to create or remove pallets, with unique pallet numbers per run, and they unload what they load, even when an assertion fails. Tests run one at a time (`workers: 1`) because they share one warehouse.

### Recorded results

Last full run: **21 passed, 0 failed, 0 skipped**, repeated twice in a row against a fresh database (Chromium, Node 22, API on Python 3.13 with SQLite). The API's own test suite also passes on PostgreSQL 16. The JSON report is written to `playwright-report/results.json`, or to `PLAYWRIGHT_JSON_OUTPUT_FILE` when set. Re-run `npm test` to reproduce.

## Project layout

```
src/
  api/          axios client (adds the login token) and API functions
  context/      AuthContext: current user and login/logout
  hooks/        useWarehouseMap (4s polling), useDashboard, ...
  pages/        Login, Warehouse map, Shuttle, Dashboard, Admin users
  components/   common, layout, warehouse (map, cell, details), operations (dialogs), dashboard (chart)
  tests/        Playwright specs and helpers
playwright.config.ts   JSON + list reporters, no webServer block
vite.config.ts         HOST/PORT and API URL mapping
```

## Known limitations

- **Token storage:** the login token is kept in `localStorage`, so a cross-site scripting bug would expose it. I chose tokens over cookies because the UI and API are on different domains in the hosted setup.
- **Polling, not push:** the map polls every 4 seconds. The dashboard loads when opened and does not refresh itself.
- **No audit trail:** unloaded pallets are kept in the database, but there is no screen showing who unloaded what and when.
- **Lists are not paginated:** fine for 24 locations and a handful of users.
- **Tests:** they assume a seeded database with at least one free storage location, run only in Chromium, and cover the local UI and API; the hosted deployment is not part of the automated suite. Two people loading the same location at the same moment is handled and checked in the API code, but there is no automated race test.
- **Mobile:** checked with a 375px browser viewport and screenshots, not on physical devices.
- **Time zone:** days in the occupancy history are UTC days.
- **Hosting:** free-tier sleep and cold starts, and free databases may expire. Check the provider's terms.
