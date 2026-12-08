# Latest: Sliding video-inspired authentication

Auth pages use `src/components/AuthForm.tsx` and
`src/app/circuit-auth.css`. A shared `src/app/(auth)/layout.tsx` keeps the
sliding diagonal panel mounted when switching routes.

This replaces the earlier static auth studio styling while retaining all
original backend endpoints. See `../AUTH_REFERENCE_UPDATE.md` for details
and testing notes. The older `auth-studio.css` is kept for design history
but is no longer imported.

---

# Premium authentication studio (latest)

`src/components/AuthForm.tsx` contains the accessible login, registration,
forgot-password, and reset-password flows. `src/app/circuit-auth.css` provides the current forest-green and mint design, imported last in `src/app/layout.tsx`.

Routes: `/login`, `/register`, `/forgot-password`, `/reset-password`.
Keep `API_ORIGIN` server-only and run the FastAPI backend alongside Next.js.
Password reset emails require SMTP credentials in the backend environment.

No auth backend endpoints were renamed; all forms retain their real API actions.
Check `../AUTH_STUDIO_CHANGELOG.md` for layout decisions and limitations.

---

# Studio dashboard design (latest)

This edition retains the premium tinted-glass design and adds `src/app/studio-dashboard.css` after the existing styling layers. The signed-in dashboard, analytics charts and wallet balance visualizations use live finance API data, with a responsive inset workspace design inspired by the user's supplied video. The reference's pink tones are translated to MoneyNest's original deep green, sea green, mint and white. All existing modules remain part of this project.

See `../UI_VIDEO_REFERENCE_CHANGELOG.md` for details and validation limitations.

---

# MoneyNest frontend - Tinted Glass edition

The original green/mint/white color palette is preserved. The new `src/app/tinted-glass.css`
file applies **tinted rather than clear** glassmorphism to selected surfaces.
Typography and contrast styles remain in `readability.css`; data tables and inputs stay
nearly opaque for legibility. Includes fallbacks for no backdrop-filter support,
high contrast and reduced transparency, and a mobile blur reduction.

## Styling precedence
`globals.css` → `premium.css` → `readability.css` → `tinted-glass.css`

---

# MoneyNest premium frontend

Node.js >= 20.9 (Node 22 LTS recommended). Install with `npm ci`, then `npm run dev` or `npm run build && npm start`.

Create `.env.local` from `.env.example` and configure the **server-only** `API_ORIGIN`.
The browser always calls the same-origin `/backend/api/v1` Next.js rewrite; login uses HttpOnly first-party session cookies. Do not set `NEXT_PUBLIC_API_URL` or put secrets in the frontend.

Routes cover Dashboard, Transactions, Wallets, Budgets, Savings Goals, Money Calendar, Loans & Debts, Subscriptions, NestAI, Financial Health, Future Simulator, Analytics, and Settings.

`npm run lint` runs TypeScript's `--noEmit` check. For integration tests, also run the FastAPI tests and test workflows against your actual deployment.

## Typography system

`src/app/readability.css` is the final visual layer. It improves font sizing, contrast, hierarchy, focus styles, financial number alignment, forms, and mobile density without changing the MoneyNest brand palette. Keep it imported after `globals.css` and `premium.css` in `src/app/layout.tsx`.

To verify changes locally, run `npm ci`, `npm run lint` and `npm run build`; test both desktop and small phone layouts. This source distribution intentionally excludes local build artifacts and installed dependencies.
