# MoneyNest — Full Project with a Populated Demo Account

This ZIP contains the **complete MoneyNest application source**, the latest
video-inspired premium dashboard and **animated sliding authentication screens**, and a **pre-seeded
local SQLite demo database**. The demo is ready as soon as both app servers run.

## Demo login (local development ONLY)

- **Email:** `durgam@gmail.com`
- **Password:** `12345678`
- **Currency:** BDT (৳)
- **Account name:** MoneyNest Demo

These are deliberately public/test credentials. There is **no real personal or
financial information** in the demo database. Do not deploy the bundled demo
database or use this account for live financial information.

## Fastest local start

### Windows 10/11

1. Install [Python 3.11+](https://www.python.org/) and [Node.js 22 LTS](https://nodejs.org/).
2. Extract this ZIP. Open the `MoneyNest` folder.
3. Double-click **`START_WINDOWS.bat`**.
4. The script installs dependencies (internet needed for first install) and
   opens separate API + web server windows. Open **http://localhost:3000**.
5. Sign in using the email and password above.

### macOS or Linux

Requires Python 3.11+, Node.js 22, npm, and Python venv support.

```bash
cd MoneyNest
bash START_MAC_LINUX.sh
```

Open **http://localhost:3000** and sign in with the demo credentials.

### Start manually

**Backend:**

```bash
cd Backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
# Copy .env.example to .env if you want to set explicit local options
python -m uvicorn app.main:app --reload --port 8000
```

**Frontend in a second terminal:**

```bash
cd Frontend
# Copy .env.example to .env.local (or rely on default http://localhost:8000)
npm ci
npm run dev
```

Open http://localhost:3000. The backend API health endpoint is
http://localhost:8000/health.

## Demo records included

| Feature | Included data |
| --- | --- |
| Dashboard | Real calculated balances, six-month cash-flow, cards, budgets, upcoming items |
| Transactions | 129 example records: income, expenses, and wallet transfers |
| Wallets | 4 accounts, with calculated BDT balances |
| Budgets | 27 monthly budgets covering nine categories, across three months |
| Savings goals | 4 goals with progress and future target dates |
| Money calendar | 9 scheduled, completed, and paid example events |
| Loans & debts | 5 examples including borrowed, lent, repaid, and overdue |
| Subscriptions | 7 examples: active, paused, cancelled, monthly and yearly |
| NestAI | 3 saved conversation histories, 8 messages; local guidance works without AI key |
| Financial health | Non-empty 90-day indicator calculated from sample transactions and debts |
| Future simulator | Loads the sample account's real monthly cash-flow and savings assumptions |
| Analytics & reports | Six-month cash-flow, categories, savings totals, CSV export |
| Settings | Demo profile with English language and BDT currency |

All examples are **fictitious**. They are not real financial advice, account
balances, payment providers, or scheduled transactions.

## Reset or refresh the demo

The shipped demo database was seeded on **6 December 2026**. To refresh
the current month and future due dates later:

```bash
cd Backend
python seed_demo.py --reset-demo
python seed_demo.py --verify
```

`--reset-demo` resets **only** the demo account and deletes its demo changes.
Any other user accounts in the local database are left untouched.
`python seed_demo.py` without flags creates the demo account only if missing
and will not overwrite existing demo records.

`python verify_demo.py` (after `python -m pip install -r requirements-dev.txt`)
checks the demo credentials and API-backed features without modifying records.

## Important security and deployment notes

1. The demo email/password are public and intentionally weak. **Never enable
   this demo account against a production server**.
2. The bundle includes `Backend/moneynest.db`, a **development-only SQLite DB**.
   Production requires PostgreSQL, a unique secret, HTTPS cookies, and proper
   SMTP configuration (see `.env.example`).
3. Password reset emails require SMTP settings. The form is implemented but
   sending real reset emails is not configured by default.
4. Optional AI-powered NestAI responses require an OpenAI API key. Without
   a key, the app uses its local data-grounded responses.
5. Node.js dependencies and Python virtual environments are intentionally not
   in the ZIP: they are operating-system-specific and installed by the scripts.
6. To avoid accidentally publishing the demo database, `.gitignore` excludes
   `*.db`; the file is included **deliberately** in this particular ZIP.

## Repository structure

- `Frontend/` — Next.js frontend including the premium auth studio and 13 modules
- `Backend/app/` — FastAPI backend, SQLAlchemy models, session security, endpoints
- `Backend/moneynest.db` — ready-to-use **demo SQLite database**
- `Backend/seed_demo.py` — deterministic demo data generator (relative dates)
- `Backend/verify_demo.py` — non-mutating integration smoke check
- `Backend/tests/` — backend automated regression tests
- `AUTH_STUDIO_CHANGELOG.md` — latest authentication UI changes
- `UI_VIDEO_REFERENCE_CHANGELOG.md` — video-inspired dashboard updates

## Quality checks performed when this package was prepared

The local API demo credentials, seven finance resource endpoints, dashboard,
analytics, financial health and NestAI history were verified with FastAPI's
TestClient. The full existing backend test suite and frontend TypeScript check
are also run separately. A full Next.js production build must still be performed
on a machine with internet access to install its platform-specific compiler.
