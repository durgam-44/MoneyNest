# MoneyNest — Complete Premium Project + Demo Account

## Latest update: animated split authentication

Login and Sign Up now use a two-sided, diagonal-sliding card inspired by the
latest supplied video, with green circuit-trace details. Forgot Password and
Reset Password use the same accessible style. The authentication routes now
share a persistent layout so the welcome panel moves during navigation.

The original forest-green, mint and white brand colors are retained. No
finance features or demo data were removed. See `AUTH_REFERENCE_UPDATE.md`.


**Start here: [START_HERE.md](START_HERE.md)**. The complete project now includes an already-populated local SQLite demo account (`durgam@gmail.com` / `12345678`) with fictional data across all finance features. The bundled database is **local development only** and must not be deployed to production.

---

# MoneyNest — Video-Inspired Studio Dashboard Edition

This release keeps the **previous MoneyNest Premium Tinted Glass** application and its
green, mint, white, and deep-green branding. The editorial landing-page experiment is
**not** part of this build. The supplied short dashboard reference video guided a
targeted redesign of the authenticated MoneyNest workspace, not a copy of the video's
different brand or business data.

## Premium authentication studio (latest)

The sign-in, registration, forgot-password, and reset-password screens now use a
dedicated visual system (`Frontend/src/app/auth-studio.css` and
`Frontend/src/components/AuthForm.tsx`). This restores the **video-inspired MoneyNest**
workspace as the base and keeps its original forest-green, sea-green, mint, and
warm-white palette.

- **Login:** a tinted finance illustration with clearly labelled example numbers,
  stronger typography, spacious fields, password visibility, and a prominent
  forgot-password link.
- **Register:** a three-step setup roadmap, account creation progress indicator,
  name/email/password fields, and readable password guidance.
- **Forgot password:** a secure-access illustration, privacy-conscious instructions,
  a meaningful success state, and a way to try another email.
- **Reset password:** a matching experience with two password fields, optional token
  entry, mismatch validation, and a sign-in action after success.
- **Quality:** mobile-first adaptations, focus indicators, contrast improvements,
  reduced-motion support, and no horizontal overflow in tested narrow viewports.

The real authentication endpoints, cookie-based session handling, and redirects are
preserved. Account recovery email delivery requires backend SMTP configuration.
See `AUTH_STUDIO_CHANGELOG.md` for the changed files and validation notes.

---

## What's new in this edition

- **Workspace frame:** floating deep-green sidebar, warm mint-white canvas, softly
  tinted, rounded panels, accessible active navigation, and refined pill actions.
- **Dashboard:** an emerald summary module with a **real computed savings rate**
  displayed as a progress ring, financial details from `/dashboard`, an interactive
  week strip, and upcoming bill reminders from the existing API.
- **Analytics:** actual income-vs-expense bars for the last **3 or 6 months**,
  a category-distribution ring, improved summary tiles, and the existing categories.
- **Wallets:** largest-wallet share and horizontal balance-distribution bars based on
  recorded wallets; negative balances are excluded from the *distribution only*.
- **Design system:** consistent green-tinted, nearly opaque frosted surfaces,
  larger radii, stronger text contrast, tabular financial amounts, and
  low-key ease-out feedback on hover and state changes.
- **Accessible layouts:** narrow-device fallbacks, keyboard-focus indicators,
  reduced-motion and reduced-transparency treatments; the designs were visually
  checked in static browser previews at widths of 320, 390, 768, 1024, and 1440 px.

**No fake finance data is inserted into the application.** Financial figures and
charts load from a signed-in user's existing FastAPI endpoints. Any separate visual-QA
screenshots show illustrative sample records and should not be confused with a live
authenticated run.

### Validation
- **18 backend API tests passed**.
- **TS/TSX source syntax** and CSS parsed cleanly.
- Visual QA static preview: no page-level horizontal overflow at the widths above.
- **Full Next.js build/type checking was not completed**, because npm package downloads
  failed in the offline environment (`EAI_AGAIN`). Run `npm ci`, `npm run lint`,
  and `npm run build` in the `MoneyNest/Frontend` directory on an online machine
  before production deployment.
- The frontend has not undergone a complete authenticated end-to-end browser test.

The new frontend styling is in `Frontend/src/app/studio-dashboard.css`, loaded last.
See `UI_VIDEO_REFERENCE_CHANGELOG.md` for a detailed, file-oriented breakdown.

---

# MoneyNest — Premium Finance Workspace

A personal-finance workspace with a premium, responsive **white, sea-green, mint and deep-green** interface. Built with **Next.js 16 / React 19** and **FastAPI / SQLAlchemy**. The existing color combination is preserved.

## Tinted glassmorphism edition (latest)

This edition adds **subtly frosted, mint-tinted glass surfaces** to the existing premium
MoneyNest interface. The original palette is unchanged: deep green `#19483f`,
sea green `#2e8b78`, mint and white. It does **not** use see-through/clear
glass as a main container background.

- **Navigation**: tinted sidebar, sticky header, selected navigation items and account menu.
- **Dashboard**: mint-white frosted cards, soft highlight borders and refined green balance card; the hero retains its dark-green contrast.
- **Financial pages**: matching summary cards and data-panel frames. Data tables, money values, inputs and labels remain nearly opaque and high contrast.
- **Forms and dialogs**: softly frosted dialog shell; solid reading surfaces for fields.
- **NestAI, analytics, simulator, settings and authentication**: consistent selective glass treatment.
- **Accessibility and performance**: `backdrop-filter` fallback, reduced-transparency/high-contrast overrides, smaller blur radii on mobile and solid print output.

Glass design tokens and overrides live in `Frontend/src/app/tinted-glass.css`,
loaded **after** `globals.css`, `premium.css`, and `readability.css` by
`Frontend/src/app/layout.tsx`. See `UI_TINTED_GLASS_CHANGELOG.md` for details.

## Premium typography and readability update

The design keeps MoneyNest's existing **deep-green, sea-green, mint, and white** colors. This release further refines the interface for professional readability:

- Consistent Manrope headings and DM Sans body text, with system-font fallbacks.
- Clearer page headings, section headings, supporting descriptions, table labels, form fields, and financial KPIs.
- Darker green-neutral secondary text for contrast, with more legible placeholders and helper text.
- Tabular-number formatting and right-aligned monetary columns in finance tables.
- More readable authentication, settings, analytics, simulator and NestAI screens.
- Improved keyboard-focus visibility, reduced-motion support, and narrow-screen layouts.

The frontend loads its styles in this order: `src/app/globals.css`, `src/app/premium.css`, `src/app/readability.css`, then `src/app/tinted-glass.css`. Typography remains in `readability.css`, while frosted surfaces and fallbacks are in `tinted-glass.css`. The original brand variables remain unchanged.

## Included modules

| Module | Main workflows |
| --- | --- |
| Dashboard | Tracked balances, six-month cash flow, recent transactions, upcoming due dates, budgets and goals |
| Transactions | Create / edit / delete income, expenses and inter-wallet transfers, filter, search, CSV export |
| Wallets | Multi-wallet management and balances derived from transaction history |
| Budgets | Monthly category limits, actual spending and remaining budget |
| Savings goals | Targets, dates, contributions and progress |
| Money calendar | Financial events, amounts, dates and statuses |
| Loans & debts | Borrowed/lent balances, repayments and optional wallet movements |
| Subscriptions | Recurring bill schedules, status and billing cycles |
| NestAI | Saved chat history, local contextual guidance, optional OpenAI-powered answers |
| Financial health | Educational 90-day activity indicator with actionable tracking suggestions |
| Future simulator | Adjustable income, expenses, duration and *hypothetical* annual-growth scenarios |
| Analytics & reports | All-time category breakdown, net cash flow and printable reports |
| Settings | Personal preferences, currency selection before entering records, change password |

### Requirements
- Node.js 20.9 or later (Node 22 LTS recommended), npm
- Python 3.11 or later
- Local SQLite for development; PostgreSQL required for production
- SMTP credentials for production password reset by email (optional during development)
- An OpenAI API key only if you want model-powered NestAI responses

## Run locally (Windows PowerShell)

From the extracted `MoneyNest` directory, open **two terminals**.

**Terminal 1 — FastAPI backend**

```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Next.js frontend**

```powershell
cd Frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Visit **http://localhost:3000**. Register your account, then add wallets and transactions. The API health check is **http://localhost:8000/health**.

For macOS/Linux, replace venv activation with `source .venv/bin/activate` and `Copy-Item` with `cp`. Keep both services running.

> The browser calls Next.js at `/backend/api/v1/...`, which proxies to FastAPI at the server-only `API_ORIGIN` (default `http://localhost:8000`). **Do not** configure `NEXT_PUBLIC_API_URL` or put secrets in the frontend; HTTP-only cookies are first-party and never exposed to application JavaScript.

## Run tests and builds

**Backend**
```powershell
cd Backend
python -m pip install -r requirements-dev.txt
python -m pytest -q tests
```

**Frontend**
```powershell
cd Frontend
npm ci
npm run lint
npm run build
```

`npm run lint` performs a TypeScript check. `npm run build` requires Next.js's native compiler for **your operating system**, downloaded as part of installation.

## Production configuration

1. Use a managed **PostgreSQL** database with TLS. Example:
   `postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require`
2. In `Backend/.env` (or deployment secrets), set `APP_ENV=production`, `DATABASE_URL`, a new random `JWT_SECRET` of at least 32 characters, `FRONTEND_ORIGINS=https://YOUR-DOMAIN`, `FRONTEND_URL=https://YOUR-DOMAIN`, and SMTP settings. Production fails to start without a strong JWT secret or PostgreSQL.
3. HTTPS must be enabled at the public site; production session cookies use `Secure`, `HttpOnly`, and `SameSite=Lax`.
4. Set `Frontend/.env.local` (or deployment environment) with `API_ORIGIN` pointing at FastAPI's *server-reachable* address. Do not expose the database, SMTP password, JWT key, or OpenAI key in Next.js public env variables.
5. Use a production ASGI process manager / reverse proxy. Protect the API with network controls, shared rate limits, logging, and monitoring. The included rate limiter is in-memory **per process**, not distributed.
6. Configure routine encrypted database backups, disaster recovery, error monitoring, and privacy/compliance processes before onboarding real users.
7. For **existing PostgreSQL installations**, back up first and apply [`Backend/migrations/001_precision_postgresql.sql`](Backend/migrations/001_precision_postgresql.sql) once. `Base.metadata.create_all()` creates missing tables but **does not upgrade existing column types**. New installations do not need this migration.
8. Remove the old `NEXT_PUBLIC_API_URL` override from prior installations, because cross-origin credentials will no longer be used.

### Authentication and password reset

Authentication uses signed, expiring **HttpOnly cookies**, validated against each user's current password hash, so a password change invalidates earlier sessions. Account-changing cookie requests require a configured `Origin` (CSRF mitigation). Registration/login and AI requests have basic rate limiting.

The password-reset endpoint **never returns a reset token to a public API client**, even in development. Set `SMTP_HOST` and `SMTP_FROM` to send emailed reset links. When testing entirely on localhost without an email provider, set `DEV_CONSOLE_RESET=true` under `APP_ENV=development` and read the reset link in the **backend terminal**. Never enable it on an internet-facing service.

For compatibility with trusted CLI integrations, signed bearer authorization is also supported by the backend, but the browser **does not store bearer tokens in local storage**.

### Precision, data safety and scope

- Financial amounts use fixed-precision `NUMERIC(...,2)` columns and Python `Decimal` calculations; amounts are validated to two decimal places.
- Every record and AI conversation is scoped to the authenticated user.
- Transfers move value between two wallets without being counted as income or expenses.
- The browser validates forms, but the backend enforces ownership, wallet relationships, required values, amount limits and monthly-budget uniqueness.
- You cannot remove a wallet with linked transactions, or silently switch account currency after you have entered financial records.
- Savings goal contributions track progress **only**; they do not move actual funds. A loan repayment optionally posts the corresponding income or expense if you choose a wallet.
- Subscription entries and calendar events are **tracking/reminders**; they do not initiate payments or generate bank transactions automatically.
- Financial reports reflect **user-entered records**, not independently verified bank data. MoneyNest has no bank integration and does not provide regulated financial advice.
- With `OPENAI_API_KEY` enabled, the backend shares limited account aggregates, goal labels and recent conversation context with the configured AI provider. Without a key, NestAI uses local guidance and makes no external AI request.

## What changed in the premium update?

- A redesigned green-gradient dashboard hero, modern typography, spacious statistic cards, richer charts, clearer tables, search/filter/export tools and improved mobile navigation.
- Simplified forms and empty states; consistent currency and locally correct dates.
- Added savings contributions, loan repayment flows, change-password UI, real chat history deletion, keyboard search shortcut, pagination and CSV export.
- Hardened authentication and secrets, account isolation, input validation and session handling.
- Fixed SQLite-only budget queries so they work with PostgreSQL too.
- Added PostgreSQL decimal migration and API tests that exercise all 7 CRUD modules.
- Removed bundled `node_modules`, Python environments, local databases, debug secrets and generated build files from the distributable.

## Limitations and verification

This package contains **editable source**, not installed dependencies. Automated FastAPI tests and a TypeScript check were run during development. A full Next.js native **production build** could not be completed in the offline evaluation environment because the archived dependencies came from Windows and the matching Linux SWC compiler was unavailable. Run `npm ci && npm run build` on the deployment machine before release and test with a real PostgreSQL instance. Production-hardening work (e.g., centrally enforced rate limiting, external penetration testing, operational backups and monitoring) is still the deployer's responsibility.
#   M o n e y N e s t  
 