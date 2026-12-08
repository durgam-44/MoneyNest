-- Existing PostgreSQL installations only. BACK UP YOUR DATABASE FIRST.
-- Run once using a PostgreSQL connection after deploying the new backend.
-- Existing floating point entries are rounded to two decimals; lost precision
-- from historical floating-point arithmetic cannot be recovered.
-- Do not run on SQLite; SQLite uses type affinity and SQLAlchemy normalizes amounts.
BEGIN;
ALTER TABLE wallets ALTER COLUMN opening_balance TYPE NUMERIC(18,2)
    USING ROUND(opening_balance::numeric, 2);
ALTER TABLE transactions ALTER COLUMN amount TYPE NUMERIC(18,2)
    USING ROUND(amount::numeric, 2);
ALTER TABLE budgets ALTER COLUMN amount TYPE NUMERIC(18,2)
    USING ROUND(amount::numeric, 2);
ALTER TABLE savings_goals ALTER COLUMN target_amount TYPE NUMERIC(18,2)
    USING ROUND(target_amount::numeric, 2);
ALTER TABLE savings_goals ALTER COLUMN current_amount TYPE NUMERIC(18,2)
    USING ROUND(current_amount::numeric, 2);
ALTER TABLE calendar_events ALTER COLUMN amount TYPE NUMERIC(18,2)
    USING ROUND(amount::numeric, 2);
ALTER TABLE loans ALTER COLUMN principal TYPE NUMERIC(18,2)
    USING ROUND(principal::numeric, 2);
ALTER TABLE loans ALTER COLUMN outstanding_amount TYPE NUMERIC(18,2)
    USING ROUND(outstanding_amount::numeric, 2);
ALTER TABLE loans ALTER COLUMN interest_rate TYPE NUMERIC(7,2)
    USING ROUND(interest_rate::numeric, 2);
ALTER TABLE subscriptions ALTER COLUMN amount TYPE NUMERIC(18,2)
    USING ROUND(amount::numeric, 2);
COMMIT;
