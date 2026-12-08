# MoneyNest

<p align="center">
  <img src="https://img.shields.io/badge/MoneyNest-Personal%20Finance%20Platform-165C46?style=for-the-badge" alt="MoneyNest">
  <img src="https://img.shields.io/badge/Next.js-16-111111?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149EAF?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/PostgreSQL-Ready-4169A1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

<p align="center">
  <b>A Full-Stack Personal Finance Management Application</b>
</p>

<p align="center">
  MoneyNest helps people keep track of income, expenses, wallets, budgets, savings goals,
  bills, and financial plans in one place. The project combines a responsive web interface
  with a Python backend, a relational database, and practical reporting tools.
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#installation">Installation</a> •
  <a href="#api-overview">API</a> •
  <a href="#project-structure">Structure</a> •
  <a href="#roadmap">Roadmap</a>
</p>

---

## Overview

**MoneyNest** is a full-stack personal finance management application built to make daily financial records easier to maintain and understand.

Instead of relying on separate spreadsheets, notes, and budgeting tools, users can manage their financial activity through one account. MoneyNest connects transactions with wallets, budgets, savings goals, obligations, and reports so changes in one area are reflected throughout the application.

The application is built with:

- **Next.js 16, React 19, and TypeScript** for the frontend.
- **Python and FastAPI** for the backend REST API.
- **SQLAlchemy** for relational data models and database access.
- **SQLite** for local development and **PostgreSQL** for production deployment.

The project was developed as an academic software engineering application, with attention to readable interfaces, separated frontend/backend responsibilities, and testable financial operations.

---

## Why MoneyNest?

Personal finance tracking becomes harder when information is scattered:

1. Daily expenses are recorded inconsistently.
2. Account balances are checked in different places.
3. Budget limits are forgotten during the month.
4. Savings goals have no clear progress record.
5. Recurring subscriptions and bills are overlooked.
6. Loans and repayments are difficult to follow.
7. Monthly financial reports require manual calculations.

MoneyNest brings these activities together without making the user navigate multiple unrelated applications.

### The idea

```text
                         USER
                          |
            +-------------+-------------+
            |                           |
            v                           v
      DAILY TRACKING               FINANCIAL PLANNING
            |                           |
      +-----+------+              +-----+------+
      |            |              |            |
  Transactions   Wallets        Budgets    Savings Goals
      |            |              |            |
      +------------+--------------+------------+
                          |
                          v
                  MONEYNEST BACKEND
                          |
                          v
                 USER FINANCIAL DATA
                          |
            +-------------+-------------+
            |             |             |
            v             v             v
         Dashboard     Analytics     Financial Health
                          |
                          v
                    Future Planning
```

The aim is straightforward: give users a more useful picture of their money so they can make better-informed everyday decisions.

---

# Features

## 1. User Registration

New users can create their own MoneyNest account.

### Registration details

- Full name
- Email address
- Password

The backend checks the submitted information before creating the account. Passwords are stored as salted hashes rather than plaintext.

### Registration flow

```text
Registration Form
       |
       v
POST /api/v1/auth/register
       |
       v
Validate Name, Email and Password
       |
       v
Check for Existing Account
       |
       v
Hash Password and Create User
       |
       v
Start Authenticated Session
       |
       v
MoneyNest Dashboard
```

---

## 2. Login and Account Sessions

Registered users can sign in using their email and password.

### Includes

- Email/password authentication
- Server-side credential verification
- Signed session cookies
- Protected finance endpoints
- Logout and session invalidation
- Password change support

The browser accesses the API through the Next.js same-origin backend proxy. Session cookies are marked `HttpOnly`, so frontend JavaScript does not need to store authentication tokens in local storage.

### Authentication flow

```text
Email + Password
       |
       v
POST /api/v1/auth/login
       |
       v
FastAPI Validates Credentials
       |
       v
Signed Session Cookie Set
       |
       v
Browser Loads /dashboard
       |
       v
Authenticated API Requests
```

---

## 3. Forgot and Reset Password

MoneyNest includes an account recovery workflow.

### Current implementation

- Users request a reset using their email address.
- The backend generates a time-limited reset token.
- The token is stored as a hash.
- A valid reset token allows the password to be updated.
- An existing session is invalidated after a password change.

**Important:** Sending reset links by email requires SMTP configuration. Without SMTP, the system should not be presented as a fully configured email recovery service.

---

## 4. Dashboard

The dashboard provides an overview of the user's financial position.

### Includes

- Combined wallet balance
- Income and expenses for the current month
- Recent transactions
- Savings and budget summaries
- Upcoming calendar items
- Cash-flow history and visual indicators

The dashboard retrieves its calculations from the backend. Its financial figures are based on the records stored for the signed-in user.

---

## 5. Transactions

Transactions are the core of the financial record system.

### Users can

- Add income and expense entries.
- Record transfers between wallets.
- Assign a category and transaction date.
- Add notes and descriptions.
- View and manage recorded transactions.

### Transaction information

```text
Transaction
├── Description
├── Type (income / expense / transfer)
├── Amount
├── Category
├── Source Wallet
├── Destination Wallet (for transfers)
├── Date
└── Notes
```

Wallet balances take recorded income, expenses, and transfers into account.

---

## 6. Wallets

The wallet module keeps different money sources together.

### Supported wallet categories

- Bank accounts
- Mobile wallets
- Cash
- Cards
- Other accounts

### Includes

- Wallet name and institution
- Currency
- Opening balance
- Calculated current balance
- Account distribution information

Wallet values are computed from the opening balance and related financial transactions rather than being maintained as unrelated figures.

---

## 7. Budgets

Budgets help users control category-level spending.

### Users can

- Create monthly category budgets.
- Set a spending limit.
- Compare the limit against recorded expenses.
- Review the amount spent and remaining.
- Edit or remove budget records.

### Budget calculation

```text
Monthly Budget Limit
          |
          v
Expenses in Matching Category + Month
          |
          v
Amount Spent
          |
          v
Remaining Budget = Limit - Spent
```

The budget calculations use transactions belonging to the current account.

---

## 8. Savings Goals

The savings goals module gives longer-term plans measurable targets.

### Users can

- Create a goal with a target amount.
- Record an initial saved amount.
- Set an optional target date.
- Add contributions as savings increase.
- Review progress toward completion.

### Example

```text
Savings Goal
├── Goal: Emergency Fund
├── Target Amount
├── Current Amount
├── Target Date
└── Completion Progress
```

Savings contributions are handled through a dedicated backend action.

---

## 9. Money Calendar

The calendar provides one place for upcoming financial events.

### Includes

- Payment and bill-related entries
- Due dates
- Associated amounts
- Status tracking
- Optional notes

MoneyNest can display upcoming records alongside other financial activity, helping users see what may need attention soon.

---

## 10. Loans and Debts

The loans and debts module tracks amounts that have been borrowed or lent.

### Includes

- Borrowed and lent records
- Principal amount
- Outstanding balance
- Interest-rate information
- Due dates
- Repayment status
- Recorded repayment actions

Repayments are processed by the backend rather than treated as unvalidated edits to displayed balances.

---

## 11. Subscriptions

Subscriptions help users organize recurring financial commitments.

### Users can record

- Service or subscription name
- Cost
- Billing cycle
- Relevant dates
- Subscription status

The module supports records for active, paused, and cancelled subscriptions. It is a tracking feature, **not** a payment processing or automatic cancellation service.

---

## 12. Analytics and Reports

MoneyNest provides reporting views built from a user's financial records.

### Includes

- Income and expense summaries
- Spending distribution by category
- Cash-flow trends
- Savings-related totals
- Visual comparisons and reporting views

### Data flow

```text
Recorded Transactions
         |
         v
   FastAPI Analytics
         |
         +--> Total Income
         +--> Total Expenses
         +--> Category Breakdown
         +--> Cash-Flow Summary
         |
         v
   Next.js Analytics UI
```

Reports are intended to make patterns easier to spot, not to replace accounting statements.

---

## 13. Financial Health

The Financial Health page calculates an informational indicator based on recorded financial activity.

It considers recent income and expenses, available wallet balances, and debt-related information.

**Note:** This indicator is a project-specific planning measure. It is not a credit score, a regulated financial rating, or a guarantee of financial stability.

---

## 14. Future Simulator

The Future Simulator explores hypothetical financial scenarios.

### Adjustable inputs

- Monthly income
- Monthly expenses
- Current savings
- Time horizon
- Hypothetical annual growth rate

The simulator uses the account's available data as a starting point and lets the user change assumptions.

### Example workflow

```text
Current Income + Expenses + Savings
                   |
                   v
              User Adjusts
               Assumptions
                   |
                   v
           Projection Calculation
                   |
                   v
         Illustrative Future Balance
```

These are **scenarios**, not investment-return predictions. Actual results can differ because of inflation, taxes, irregular income, fees, and changing market conditions.

---

## 15. NestAI

NestAI is the application's conversational finance assistant.

### Includes

- Questions about recorded financial activity
- Spending and savings-related guidance
- Saved conversation history
- Follow-up messages within conversations
- Deleting stored conversations

NestAI can use local, data-grounded responses. When an external OpenAI API key is configured, the application can also request model-generated responses.

External AI usage may incur API charges. Users should not treat the assistant's replies as professional financial advice.

---

## 16. Settings

The settings page provides account-level preferences.

### Currently supported

- Full name
- Account currency (`BDT`, `USD`, `EUR`)
- Language preference (`English`, `বাংলা`)
- Password management

MoneyNest applies backend validation to settings changes, including safeguards around changes that could conflict with existing financial records.

---

# Technology Stack

## Frontend

| Technology | Purpose |
| --- | --- |
| Next.js 16 | Web framework and application routing |
| React 19 | Interactive user interface |
| TypeScript | Type-checked frontend code |
| CSS | Responsive layouts and component styling |
| Next.js rewrites | Same-origin proxy to the backend |

## Backend

| Technology | Purpose |
| --- | --- |
| Python | Backend programming language |
| FastAPI | REST API framework |
| Uvicorn | ASGI application server |
| Pydantic | Request validation |
| SQLAlchemy 2 | ORM and relational database access |
| psycopg | PostgreSQL connectivity |
| python-dotenv | Environment configuration |

## Data, Security and Testing

| Technology | Purpose |
| --- | --- |
| SQLite | Local development database |
| PostgreSQL | Production database option |
| PBKDF2-SHA256 | Password hashing |
| Signed session cookies | Authenticated browser sessions |
| pytest | Automated backend tests |
| FastAPI TestClient / httpx | API test requests |
| OpenAI API | Optional external NestAI responses |
| SMTP | Optional password-reset email delivery |

---

# Architecture

MoneyNest follows a separated frontend, backend, and database architecture.

```text
+--------------------------------------------------+
|                     USER                         |
|             Desktop / Mobile Browser             |
+-------------------------+------------------------+
                          |
                          v
+--------------------------------------------------+
|              NEXT.JS + REACT FRONTEND            |
|                                                  |
|   Authentication      Dashboard                  |
|   Transactions        Wallets                    |
|   Budgets             Savings Goals              |
|   Calendar            Loans & Debts              |
|   Subscriptions       Analytics                  |
|   Financial Health    Future Simulator           |
|   NestAI              Settings                   |
+-------------------------+------------------------+
                          |
                   HTTPS / REST
                          |
                /backend/api/v1/*
                          |
                          v
+--------------------------------------------------+
|                     FASTAPI                      |
|                                                  |
|   Authentication & Session Validation            |
|   Input Validation                               |
|   Finance Record Operations                     |
|   Wallet and Budget Calculations                 |
|   Dashboard and Analytics Endpoints              |
|   AI Conversation Endpoints                      |
+-------------------------+------------------------+
                          |
                          v
+--------------------------------------------------+
|                   SQLALCHEMY                     |
|              ORM / Database Access               |
+-------------------------+------------------------+
                          |
                          v
+--------------------------------------------------+
|               RELATIONAL DATABASE                |
|                                                  |
|        SQLite (local development)                |
|        PostgreSQL (production)                    |
+--------------------------------------------------+
```

## Request lifecycle

```text
User Action
    |
    v
React Component
    |
    v
Frontend API Helper
    |
    v
Next.js /backend Proxy
    |
    v
FastAPI Route
    |
    +--> Validate Session
    +--> Validate Request
    +--> Apply User-Specific Query
    |
    v
SQLAlchemy Transaction / Query
    |
    v
JSON Response
    |
    v
Updated User Interface
```

The frontend does not connect directly to the database. Data validation and access controls are handled on the backend.

---

# Project Structure

```text
MoneyNest/
|
|-- Backend/
|   |-- app/
|   |   |-- database.py
|   |   |-- main.py
|   |   |-- models.py
|   |   |-- schemas.py
|   |   `-- security.py
|   |
|   |-- migrations/
|   |-- tests/
|   |   `-- test_api.py
|   |-- requirements.txt
|   |-- requirements-dev.txt
|   |-- seed_demo.py
|   |-- verify_demo.py
|   `-- .env.example
|
|-- Frontend/
|   |-- src/
|   |   |-- app/
|   |   |   |-- (auth)/
|   |   |   |   |-- login/
|   |   |   |   |-- register/
|   |   |   |   |-- forgot-password/
|   |   |   |   `-- reset-password/
|   |   |   |
|   |   |   |-- (workspace)/
|   |   |   |   |-- dashboard/
|   |   |   |   |-- transactions/
|   |   |   |   |-- wallets/
|   |   |   |   |-- budgets/
|   |   |   |   |-- savings-goals/
|   |   |   |   |-- calendar/
|   |   |   |   |-- loans-debts/
|   |   |   |   |-- subscriptions/
|   |   |   |   |-- analytics/
|   |   |   |   |-- financial-health/
|   |   |   |   |-- future-simulator/
|   |   |   |   |-- nest-ai/
|   |   |   |   `-- settings/
|   |   |   |
|   |   |   |-- circuit-auth.css
|   |   |   |-- globals.css
|   |   |   `-- layout.tsx
|   |   |
|   |   |-- components/
|   |   |   |-- AuthForm.tsx
|   |   |   |-- DashboardPage.tsx
|   |   |   |-- InsightPages.tsx
|   |   |   |-- NestAIPage.tsx
|   |   |   |-- ResourcePage.tsx
|   |   |   |-- SettingsPage.tsx
|   |   |   |-- Sidebar.tsx
|   |   |   `-- Topbar.tsx
|   |   |
|   |   `-- lib/
|   |       |-- api.ts
|   |       |-- CurrencyContext.tsx
|   |       `-- utils.ts
|   |
|   |-- next.config.ts
|   |-- package.json
|   |-- package-lock.json
|   `-- .env.example
|
|-- START_WINDOWS.bat
|-- START_MAC_LINUX.sh
|-- START_HERE.md
|-- .gitignore
`-- README.md
```

Local virtual environments, installed dependencies, build output, and database files are intentionally excluded from Git.

---

# Frontend Architecture

The frontend is located in:

```text
Frontend/
```

Its application source code is in:

```text
Frontend/src/
```

## Next.js Routes

The `src/app/` directory defines the application's routes.

The authenticated workspace includes dashboard, transaction, wallet, budget, savings, subscription, reporting, and settings pages.

Authentication routes are grouped under:

```text
Frontend/src/app/(auth)/
```

The shared authentication layout maintains the animated transition between login and registration.

## React Components

| File | Responsibility |
| --- | --- |
| `AuthForm.tsx` | Registration, login, password recovery and reset forms |
| `DashboardPage.tsx` | Main financial overview |
| `ResourcePage.tsx` | Shared interface for several finance record modules |
| `InsightPages.tsx` | Analytics, financial health, and future simulation |
| `NestAIPage.tsx` | AI assistant interface and conversations |
| `SettingsPage.tsx` | Profile and application preferences |
| `Sidebar.tsx` | Workspace navigation |
| `Topbar.tsx` | Workspace header |

## API Client

The frontend's API helper is:

```text
Frontend/src/lib/api.ts
```

It calls the API using a same-origin path:

```text
/backend/api/v1
```

The Next.js rewrite configuration in `Frontend/next.config.ts` forwards these requests to the configured FastAPI server.

---

# Backend Architecture

The backend is located in:

```text
Backend/
```

Core modules:

| File | Responsibility |
| --- | --- |
| `app/main.py` | FastAPI application, routes, and finance operations |
| `app/models.py` | SQLAlchemy database models |
| `app/schemas.py` | Pydantic request validation |
| `app/security.py` | Password handling and session authentication |
| `app/database.py` | Database engine and session configuration |
| `seed_demo.py` | Creates local fictional demo data |
| `verify_demo.py` | Checks a seeded demo account and API endpoints |
| `tests/test_api.py` | API regression tests |

## Backend request flow

```text
HTTP Request
      |
      v
FastAPI Endpoint
      |
      v
Authentication / Authorization
      |
      v
Input Validation
      |
      v
Business Logic
      |
      v
SQLAlchemy Model / Query
      |
      v
Database
      |
      v
HTTP Response
```

The backend enforces user ownership when reading and modifying protected finance records.

---

# Database

MoneyNest stores financial information in relational tables.

## Main tables

| Table | Stores |
| --- | --- |
| `users` | Account information and authentication fields |
| `wallets` | Account and wallet details |
| `transactions` | Income, expense, and transfer records |
| `budgets` | Budget limits and categories |
| `savings_goals` | Savings targets and recorded progress |
| `calendar_events` | Financial calendar items |
| `loans` | Borrowing, lending, and repayment information |
| `subscriptions` | Recurring services and billing information |
| `ai_conversations` | NestAI conversation metadata |
| `ai_messages` | Messages within saved conversations |

## Local database

The local SQLite file is created under:

```text
Backend/moneynest.db
```

It is excluded from Git by `.gitignore`. A new local database can be initialized when the backend starts and populated with the demo seed script.

## Production database

For a live deployment, use PostgreSQL and provide its connection string through `DATABASE_URL`.

Do not use an ephemeral cloud filesystem as the only location for real financial records. Apply appropriate backup, retention, and database migration procedures before handling production data.

---

# Authentication & Security

MoneyNest uses password hashing and server-managed signed sessions.

## Login flow

```text
User Logs In
      |
      v
POST /api/v1/auth/login
      |
      v
Check Email and Password
      |
      v
Verify Password Hash
      |
      v
Set Signed HttpOnly Cookie
      |
      v
Authenticated Session
      |
      v
Access User-Owned Resources
```

## Security measures in the codebase

- Passwords are hashed using PBKDF2-SHA256 with per-password salts.
- Session data is signed with a server-side secret.
- Authentication cookies are `HttpOnly`.
- Production settings require secure cookies and a strong secret.
- Protected database queries are scoped to the authenticated user.
- API inputs are validated on the backend.
- Password reset tokens are stored as hashes and expire.
- Sensitive configuration is read from environment variables.

### Production security checklist

Before a public deployment:

- [ ] Set `APP_ENV=production`.
- [ ] Configure a unique, high-entropy `JWT_SECRET`.
- [ ] Enable HTTPS and secure cookies.
- [ ] Use a persistent PostgreSQL database.
- [ ] Set `FRONTEND_ORIGINS` to the real frontend domain.
- [ ] Configure and test a secure password-reset email provider.
- [ ] Keep secrets and the local demo database out of the repository.
- [ ] Review logging, database access, rate limits, and backups.
- [ ] Complete deployment and browser-level security testing.

**Do not publish the local seeded demo account as a real financial account.**

---

# Required Software

Install the following before running the project.

## 1. Git

Download: https://git-scm.com/

Verify:

```bash
git --version
```

## 2. Python

**Python 3.13 (64-bit)** is recommended for Windows development with the dependency versions currently used in this project.

Check the installed versions:

```bat
py -0p
```

Verify Python 3.13:

```bat
py -3.13 --version
```

Using Python 3.14 may trigger native package compilation issues with some of the project's pinned dependencies.

## 3. Node.js and npm

Install Node.js 22 from:

https://nodejs.org/

Verify:

```bash
node --version
npm --version
```

## 4. Editor

Recommended: **Visual Studio Code**

https://code.visualstudio.com/

Useful extensions:

- Python
- Pylance
- ESLint
- GitLens (optional)

## 5. Database

SQLite works locally without a separate database server.

PostgreSQL is needed for the project's production database configuration.

---

# Installation

## Step 1 - Clone the Repository

```bash
git clone https://github.com/durgam-44/MoneyNest.git
cd MoneyNest
```

Ensure the cloned project contains the `Backend` and `Frontend` directories.

---

## Step 2 - Quick Start on Windows

From the project root, run:

```bat
START_WINDOWS.bat
```

The startup script prepares the Python environment, installs backend and frontend dependencies, and starts the local servers.

**Do not copy `Backend/.venv` or `Frontend/node_modules` from another computer.** Each computer should install its own environment and dependencies.

If you prefer to run the services manually, use the following steps.

---

## Step 3 - Configure the Backend (Windows CMD)

From the project root:

```bat
cd Backend
```

Create a virtual environment using Python 3.13:

```bat
py -3.13 -m venv .venv
```

Upgrade pip:

```bat
.venv\Scripts\python.exe -m pip install --upgrade pip
```

Install backend dependencies:

```bat
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create local environment settings:

```bat
copy .env.example .env
```

Start FastAPI:

```bat
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

The backend will be available at:

```text
http://localhost:8000
```

Health-check endpoint:

```text
http://localhost:8000/health
```

Leave this terminal running.

---

## Step 4 - Configure the Frontend

Open **a second terminal** in the main MoneyNest project directory.

```bat
cd Frontend
```

Create the local frontend configuration:

```bat
copy .env.example .env.local
```

Install JavaScript dependencies:

```bat
npm ci
```

Start Next.js:

```bat
npm run dev
```

Open the application:

```text
http://localhost:3000
```

Login page:

```text
http://localhost:3000/login
```

Both the frontend and backend must be running for the complete application to work.

---

## Step 5 - macOS and Linux

The repository includes:

```bash
bash START_MAC_LINUX.sh
```

Alternatively, create a Python virtual environment, install the backend requirements, and start Uvicorn manually. Run the Next.js frontend in a separate terminal using `npm ci` and `npm run dev`.

---

# Local Demo Account and Sample Data

The repository contains a development-only data generator:

```text
Backend/seed_demo.py
```

It creates a fictional demonstration account and financial records across the main features.

From `Backend/`, using the project's Python environment:

```bash
python seed_demo.py
```

Verify the demo data:

```bash
python seed_demo.py --verify
```

To intentionally recreate the demo account and its records:

```bash
python seed_demo.py --reset-demo
```

**Warning:** `--reset-demo` deletes the existing demo user's records before recreating them. It is intended only for local development.

### Typical seeded data

The demo generator can populate:

- Wallets and opening balances
- Income, expenses, and transfers
- Monthly budgets
- Savings goals
- Calendar events
- Loans and repayments
- Subscriptions
- NestAI conversation history

Demo credentials are defined in `Backend/seed_demo.py`. They are publicly known development credentials and must never be used for a live financial account.

### Note on GitHub

The SQLite database is **not included in a normal Git commit** because `.gitignore` excludes database files. Run the seed script after cloning if you want the sample account and records.

---

# Running MoneyNest

Two development servers run together:

```text
+-------------------------------+
| Terminal 1 - FastAPI Backend  |
| http://localhost:8000         |
+-------------------------------+

+-------------------------------+
| Terminal 2 - Next.js Frontend |
| http://localhost:3000         |
+-------------------------------+
```

### Verify the backend

Open:

```text
http://localhost:8000/health
```

Expected response when the database is reachable:

```json
{
  "status": "ok",
  "application": "MoneyNest API"
}
```

### Open the application

```text
http://localhost:3000/login
```

Create a local account or seed the fictional demo data before signing in.

---

# API Overview

The backend uses the prefix:

```text
/api/v1
```

The frontend reaches these endpoints through `/backend/api/v1`.

## Health

```http
GET /health
```

## Authentication

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
GET  /api/v1/auth/me
POST /api/v1/auth/change-password
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

### Example registration request

```http
POST /api/v1/auth/register
Content-Type: application/json
```

```json
{
  "full_name": "Example User",
  "email": "example@example.com",
  "password": "choose-a-unique-password"
}
```

### Example login request

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "example@example.com",
  "password": "choose-a-unique-password"
}
```

## User Settings

```http
GET   /api/v1/settings
PATCH /api/v1/settings
```

## Finance Resources

The same REST pattern serves these resources:

```text
wallets
transactions
budgets
savings-goals
calendar
loans-debts
subscriptions
```

Operations:

```http
GET    /api/v1/data/{resource}
GET    /api/v1/data/{resource}/{item_id}
POST   /api/v1/data/{resource}
PATCH  /api/v1/data/{resource}/{item_id}
DELETE /api/v1/data/{resource}/{item_id}
```

## Savings Contributions and Loan Repayments

```http
POST /api/v1/data/savings-goals/{goal_id}/contribute
POST /api/v1/data/loans-debts/{loan_id}/repay
```

## Financial Reports

```http
GET /api/v1/dashboard
GET /api/v1/analytics
GET /api/v1/financial-health
```

## NestAI

```http
POST   /api/v1/ai/chat
GET    /api/v1/ai/conversations
GET    /api/v1/ai/conversations/{conversation_id}
DELETE /api/v1/ai/conversations/{conversation_id}
```

Protected endpoints require an authenticated session. The same-origin frontend proxy handles cookie-based browser access.

---

# Configuration and Environment

## Backend Configuration

Copy:

```text
Backend/.env.example
```

to:

```text
Backend/.env
```

Main settings:

| Variable | Purpose |
| --- | --- |
| `APP_ENV` | `development` or `production` |
| `DATABASE_URL` | Database connection string |
| `JWT_SECRET` | Secret for signed sessions |
| `ACCESS_TOKEN_MINUTES` | Session lifetime |
| `COOKIE_SECURE` | HTTPS-only cookies |
| `FRONTEND_ORIGINS` | Allowed browser origins |
| `FRONTEND_URL` | Frontend address for links |
| `SMTP_HOST` / `SMTP_PORT` | Mail server for password recovery |
| `SMTP_USER` / `SMTP_PASSWORD` | Mail credentials |
| `SMTP_FROM` | Sender address |
| `OPENAI_API_KEY` | Optional external AI support |
| `OPENAI_MODEL` | Optional model selection |

## Frontend Configuration

Copy:

```text
Frontend/.env.example
```

to:

```text
Frontend/.env.local
```

Local default:

```env
API_ORIGIN=http://localhost:8000
```

For a hosted backend, replace the URL with the real backend origin.

### Never commit secrets

Do not upload:

```text
Backend/.env
Frontend/.env.local
Backend/moneynest.db
Backend/.venv/
Frontend/node_modules/
Frontend/.next/
```

The project's `.gitignore` excludes local environment files, dependencies, and database files. Check `git status` before every push.

---

# Testing

MoneyNest includes automated backend tests and a frontend TypeScript check.

## Backend Tests

From the `Backend` directory:

```bash
python -m pip install -r requirements-dev.txt
python -m pytest -q tests
```

The existing backend suite covers:

- Registration, login, logout, and sessions
- Authenticated user isolation
- Wallet balances and internal transfers
- Transaction validation
- Budget validation and duplicate safeguards
- Savings contributions
- Loan repayments
- Reports and account settings
- Password recovery behavior
- Create/update/delete operations for supported resources

**Last verified project snapshot:** 18 backend tests passed. This is not a substitute for production acceptance or penetration testing.

## Demo API Verification

After seeding the local demo database:

```bash
python verify_demo.py
```

This checks the seeded account and several backend API responses.

## Frontend Type Checking

From the `Frontend` directory:

```bash
npm ci
npm run lint
```

## Production Build

```bash
npm run build
```

A complete production build, real browser login flows, and live deployment should be checked on the target environment before release.

---

# Troubleshooting

## Python environment fails on another computer

**Symptom:** The startup script reports that Python cannot be found at a path belonging to the previous PC.

**Cause:** The copied `.venv` contains machine-specific paths.

**Fix (Windows CMD, from the project root):**

```bat
rmdir /s /q Backend\.venv
py -3.13 -m venv Backend\.venv
START_WINDOWS.bat
```

Delete the environment only after closing programs currently using it. Do not delete the database.

---

## `pydantic-core` fails to build

**Symptom:** pip attempts to build a Rust library and reports `maturin`, `cargo`, or Microsoft C++ compilation errors.

**Likely cause:** The installed Python version does not have a compatible prebuilt wheel for the project's pinned dependencies.

**Recommended approach:** Use 64-bit Python 3.13 for this project and recreate the virtual environment. Avoid installing Rust or C++ build tools unless you deliberately intend to compile dependencies from source.

---

## `psycopg-binary` has no matching distribution

Check the Python version and architecture:

```bat
py -0p
py -3.13 --version
```

Recreate the environment using a compatible Python version, then retry the installation. Do not change dependency versions blindly without testing the full environment.

---

## Node.js runs the wrong executable on Windows

**Symptom:** `node` gives no useful output or npm terminates unexpectedly.

Check:

```bat
where node
node.exe --version
```

The expected Node.js installation is typically under:

```text
C:\Program Files\nodejs\
```

If another executable appears first in `PATH`, correct the executable resolution before running the frontend.

---

## Frontend starts but data does not load

Check that FastAPI is running:

```text
http://localhost:8000/health
```

Verify `Frontend/.env.local` contains a reachable `API_ORIGIN`. Then restart the frontend development server.

---

## Demo account does not exist after cloning

The GitHub repository does not include the local SQLite database.

From `Backend/`, run:

```bash
python seed_demo.py
```

The script creates the development demo account and records.

---

## Forgot Password does not send email

The password recovery API requires SMTP configuration. Without an email service, the public workflow cannot deliver messages.

Set the appropriate `SMTP_*` variables in the backend environment and test the flow with a development account.

---

## NestAI does not return an external model response

An external OpenAI response requires a valid `OPENAI_API_KEY` and access to the configured model. Without an API key, the application uses its locally available guidance behavior.

---

# Development Workflow

A practical development and verification sequence:

```text
1. Clone Repository
       |
       v
2. Create Backend Virtual Environment
       |
       v
3. Install Python Dependencies
       |
       v
4. Start FastAPI
       |
       v
5. Verify /health
       |
       v
6. Install Frontend Dependencies
       |
       v
7. Start Next.js
       |
       v
8. Register or Seed Local Demo Account
       |
       v
9. Test Finance Features
       |
       v
10. Run Backend Tests and TypeScript Check
```

For changes to a finance module, update both the API/data validation and the relevant frontend component when necessary.

---

# Current Limitations

MoneyNest is currently an academic software project. It is not a bank, payment processor, or certified financial advisory system.

Known limitations include:

- Financial records are entered manually.
- Live bank and mobile banking synchronization is not available.
- Subscriptions are tracked, not automatically charged or cancelled.
- The financial health indicator is informational, not a credit score.
- Simulator results are hypothetical, not guaranteed forecasts.
- External NestAI responses require an API key and possibly paid API usage.
- Email-based account recovery requires a configured mail service.
- Production hosting, monitoring, backups, and end-to-end browser validation need additional work.

---

# Roadmap

## Phase 1 - Core Finance Platform

- [x] Account registration and authentication
- [x] Wallet and transaction management
- [x] Budget tracking
- [x] Savings goals
- [x] Money calendar
- [x] Loans and debts
- [x] Subscription records
- [x] Dashboard and analytics

## Phase 2 - Financial Planning

- [x] Financial health indicator
- [x] Future scenario simulator
- [x] NestAI conversation history
- [x] Local data-grounded guidance
- [ ] More detailed planning reports
- [ ] Customizable financial dashboards
- [ ] Better scheduled reminders

## Phase 3 - Integrations and Reliability

- [ ] Optional bank-data integrations
- [ ] Automated transaction imports
- [ ] Production email delivery
- [ ] Background notification services
- [ ] Automated frontend end-to-end tests
- [ ] Formal backup and restore procedures
- [ ] Deployment monitoring and alerts

## Phase 4 - Production Readiness

- [ ] Hosted PostgreSQL deployment validation
- [ ] Complete performance and security review
- [ ] Production-grade logging and observability
- [ ] Accessibility audit
- [ ] Release documentation and operational procedures

---

# Future Vision

The long-term goal is to make MoneyNest a more dependable personal finance workspace.

```text
                   MONEYNEST
                       |
        +--------------+--------------+
        |              |              |
        v              v              v
     TRACKING       PLANNING       INSIGHTS
        |              |              |
        +--------------+--------------+
                       |
                       v
               CONNECTED FINANCE DATA
                       |
        +--------------+--------------+
        |              |              |
        v              v              v
   SMART IMPORTS    REMINDERS     BETTER REPORTS
                       |
                       v
            MORE INFORMED DECISIONS
```

Future development will focus on better data capture, more useful analysis, and stronger deployment practices rather than adding features without a clear purpose.

---

# Contributing

Contributions and improvements can be proposed through GitHub issues or pull requests when repository access is available.

## Recommended contribution process

1. Fork the repository or create a working branch.
2. Make a focused change.
3. Test the related backend and frontend behavior.
4. Document any change in configuration or behavior.
5. Open a pull request describing what changed and how it was tested.

Example:

```bash
git checkout -b feature/budget-improvements
git add .
git commit -m "Improve budget progress calculations"
git push origin feature/budget-improvements
```

Do not include secrets, `.env` files, virtual environments, or local database records in commits.

---

# GitHub Repository

**Repository:** [github.com/durgam-44/MoneyNest](https://github.com/durgam-44/MoneyNest)

**Developer:** [durgam-44](https://github.com/durgam-44)

---

# Disclaimer

MoneyNest is developed for educational, software engineering, and demonstration purposes.

The project does not provide banking services, execute real payments, or guarantee the accuracy of financial decisions. Any financial health indicators, projections, or AI responses are informational and should not be treated as professional financial advice.

Do not enter real financial credentials or sensitive personal data into a publicly shared demo installation.

---

# License

No open-source license is included in the current repository.

Until a license is added, the source code is **not automatically licensed for reuse, modification, or redistribution by third parties**. If the project is later released as open source, an explicit license should be chosen.

---

# Author

<p align="center">
  <b>MoneyNest</b>
  <br>
  Personal Finance Management Platform
  <br><br>
  Developed by <b>durgam-44</b>
  <br><br>
  <a href="https://github.com/durgam-44">
    <img src="https://img.shields.io/badge/GitHub-durgam--44-181717?style=for-the-badge&logo=github" alt="GitHub">
  </a>
</p>

---

<p align="center">
  <b>MoneyNest — Keep your finances in focus.</b>
</p>
