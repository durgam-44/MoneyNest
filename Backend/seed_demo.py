"""Local-only MoneyNest demo data generator.

Run from Backend/: python seed_demo.py
WARNING: Uses deliberately public/demo credentials. Never run in production.

The user can regenerate relative-to-today dates with --reset-demo.
All finance records are fictitious and stored in local SQLite only.
"""
from __future__ import annotations

import argparse
import calendar
import os
import sys
from datetime import date, datetime, timedelta
from decimal import Decimal

from sqlalchemy import func

from app.database import Base, DATABASE_URL, SessionLocal, engine
from app.models import (
    AIConversation, AIMessage, Budget, CalendarEvent, Loan,
    SavingsGoal, Subscription, Transaction, User, Wallet,
)
from app.security import hash_password, verify_password

DEMO_EMAIL = "durgam@gmail.com"
DEMO_PASSWORD = "12345678"  # Intentionally weak PUBLIC DEMO password. Local only.
MARKER = "Fictional MoneyNest demo data. Not real financial records."


def require_local_sqlite() -> None:
    if os.getenv("APP_ENV", "development").lower() == "production":
        raise SystemExit("Demo seeding is forbidden in APP_ENV=production.")
    if not DATABASE_URL.startswith("sqlite:///"):
        raise SystemExit("Demo seeding only supports a local SQLite database.")


def relative_month(reference: date, offset: int) -> tuple[int, int]:
    index = reference.year * 12 + reference.month - 1 + offset
    return index // 12, index % 12 + 1


def in_month(reference: date, offset: int, day: int) -> date:
    year, month = relative_month(reference, offset)
    return date(year, month, min(day, calendar.monthrange(year, month)[1]))


def money(value: str | int) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"))


def create_demo(db, reference: date) -> User:
    user = User(
        full_name="MoneyNest Demo",
        email=DEMO_EMAIL,
        password_hash=hash_password(DEMO_PASSWORD),
        currency="BDT",
        language="English",
        created_at=datetime.combine(reference - timedelta(days=190), datetime.min.time()),
    )
    db.add(user)
    db.flush()

    wallet_specs = [
        ("Everyday Bank Account", "Bank", "Dutch-Bangla Bank", "85000.00"),
        ("bKash Wallet", "Mobile wallet", "bKash", "12800.00"),
        ("Savings Account", "Bank", "Savings account", "96500.00"),
        ("Cash on Hand", "Cash", "Personal cash", "5800.00"),
    ]
    wallets = {}
    for name, type_, institution, opening in wallet_specs:
        item = Wallet(
            user_id=user.id, name=name, type=type_,
            institution=institution, currency="BDT",
            opening_balance=money(opening),
        )
        db.add(item)
        db.flush()
        wallets[name] = item.id

    bank = wallets["Everyday Bank Account"]
    bkash = wallets["bKash Wallet"]
    savings = wallets["Savings Account"]
    cash = wallets["Cash on Hand"]

    def tx(title, type_, amount, category, when, wallet, destination=None, notes=None):
        db.add(Transaction(
            user_id=user.id,
            wallet_id=wallet,
            transfer_to_wallet_id=destination,
            title=title,
            type=type_,
            amount=money(amount),
            category=category,
            date=when,
            notes=(notes or MARKER),
        ))

    # Historical months + current month; current-month records never lie in the future.
    # Spreading records over six months produces populated cash-flow, analytics,
    # financial health, budget spending, and simulator starting values.
    for index in range(-5, 1):
        current = index == 0

        def add(day, title, kind, amount, category, wallet_id, dest=None, note=None):
            when = in_month(reference, index, day)
            if current and when > reference:
                return
            tx(title, kind, amount, category, when, wallet_id, dest, note)

        add(1, "Monthly salary", "income", "75000.00", "Salary", bank)
        add(2, "Apartment rent", "expense", "23500.00", "Housing", bank)
        add(2, "bKash top-up", "transfer", "15500.00", "Transfer", bank, bkash,
            "Internal wallet top-up; this is not an expense.")
        add(3, "Grocery shopping", "expense", "4500.00", "Food & groceries", bkash)
        add(4, "Bus and rideshare", "expense", "2300.00", "Transport", bkash)
        add(4, "Home internet", "expense", "1250.00", "Bills", bank)
        add(5, "Savings transfer", "transfer", "10000.00", "Transfer", bank, savings,
            "Moving funds between personal wallets (not an expense).")
        add(5, "Mobile plan renewal", "expense", "650.00", "Bills", bkash)
        add(6, "Freelance design payment", "income", str(12000 + (index + 5) * 2100), "Freelance", bank)
        add(8, "Utilities and electricity", "expense", "2200.00", "Bills", bank)
        add(9, "Coffee and snacks", "expense", "780.00", "Food & groceries", cash)
        add(11, "Pharmacy", "expense", "1200.00", "Health", bkash)
        add(12, "Groceries — fresh produce", "expense", "3100.00", "Food & groceries", bkash)
        add(14, "Streaming subscription", "expense", "950.00", "Entertainment", bank)
        add(16, "Weekend transport", "expense", "1150.00", "Transport", cash)
        add(17, "Online course fee", "expense", "2600.00", "Education", bank)
        add(19, "Household essentials", "expense", "1550.00", "Shopping", bank)
        add(21, "Dining out", "expense", "1450.00", "Food & groceries", bkash)
        add(23, "Family gift", "expense", "1800.00", "Other", bank)
        add(24, "Cash withdrawal to wallet", "transfer", "4000.00", "Transfer", bank, cash,
            "Internal transfer — does not count as spending.")
        add(25, "Side gig payment", "income", str(2200 + (index + 5) * 360), "Freelance", bkash)
        add(26, "Health and wellness", "expense", "650.00", "Health", cash)
        add(27, "Online shopping", "expense", "1600.00", "Shopping", bank)
        add(28, "Phone accessories", "expense", "900.00", "Shopping", bkash)

    # Keep a non-zero current budget progress and a populated budget history.
    budget_specs = [
        ("Food & groceries", "Food & groceries", "11500.00"),
        ("Housing", "Housing", "26000.00"),
        ("Transport", "Transport", "6500.00"),
        ("Bills & utilities", "Bills", "5500.00"),
        ("Shopping", "Shopping", "4500.00"),
        ("Healthcare", "Health", "3200.00"),
        ("Learning", "Education", "3500.00"),
        ("Entertainment", "Entertainment", "2600.00"),
        ("Everything else", "Other", "4200.00"),
    ]
    for offset in range(-2, 1):
        year, month = relative_month(reference, offset)
        month_text = f"{year:04d}-{month:02d}"
        for title, category, amount in budget_specs:
            db.add(Budget(
                user_id=user.id, name=title, category=category,
                amount=money(amount), period="monthly", month=month_text,
            ))

    goal_specs = [
        ("Emergency fund", "150000.00", "86000.00", 310),
        ("New laptop", "85000.00", "57200.00", 175),
        ("Cox's Bazar trip", "55000.00", "21000.00", 125),
        ("Future home fund", "350000.00", "68000.00", 820),
    ]
    for name, target, current_amount, days in goal_specs:
        db.add(SavingsGoal(
            user_id=user.id, name=name,
            target_amount=money(target),
            current_amount=money(current_amount),
            target_date=reference + timedelta(days=days),
        ))

    events = [
        ("Electricity bill due", "bill", "2200.00", 4, "upcoming", "Check monthly payment date."),
        ("Internet renewal reminder", "reminder", "1250.00", 8, "upcoming", "Renew home connection."),
        ("Loan installment", "payment", "3500.00", 13, "upcoming", "Laptop installment payment."),
        ("Next salary", "salary", "75000.00", 24, "upcoming", "Expected monthly salary (illustrative)."),
        ("Insurance review", "reminder", "0", 35, "upcoming", "Review available coverage."),
        ("Annual membership", "bill", "1800.00", 52, "upcoming", "Example membership renewal."),
        ("Last electricity bill", "bill", "2100.00", -26, "paid", "Previously settled."),
        ("Last bank transfer review", "other", "0", -13, "done", "Completed personal record review."),
        ("Groceries payment reminder", "payment", "2500.00", -6, "paid", "Previously settled."),
    ]
    for title, event_type, amount, delta, status, notes in events:
        db.add(CalendarEvent(
            user_id=user.id, title=title, type=event_type,
            amount=money(amount), due_date=reference + timedelta(days=delta),
            status=status, notes=notes + " " + MARKER,
        ))

    loan_specs = [
        ("Laptop installment", "borrowed", "45000", "27500", "6.50", 180, "active"),
        ("Family loan received", "borrowed", "20000", "9500", "0", 60, "active"),
        ("Loan to a friend", "lent", "16500", "11500", "0", 110, "active"),
        ("Completed small loan", "borrowed", "12000", "0", "0", -65, "paid"),
        ("Past-due installment", "borrowed", "7500", "7500", "0", -12, "overdue"),
    ]
    for name, type_, principal, outstanding, rate, delta, status in loan_specs:
        db.add(Loan(
            user_id=user.id, name=name, type=type_,
            principal=money(principal), outstanding_amount=money(outstanding),
            interest_rate=money(rate), due_date=reference + timedelta(days=delta),
            status=status,
        ))

    subscription_specs = [
        ("Music streaming", "320", "monthly", 8, "Entertainment", "active"),
        ("Video streaming", "950", "monthly", 11, "Entertainment", "active"),
        ("Cloud storage", "230", "monthly", 16, "Technology", "active"),
        ("Mobile data plan", "650", "monthly", 25, "Bills", "active"),
        ("Learning membership", "4500", "yearly", 140, "Education", "active"),
        ("Habit tracker", "199", "monthly", 18, "Productivity", "paused"),
        ("Old software plan", "950", "monthly", -23, "Software", "cancelled"),
    ]
    for name, amount, cycle, delta, category, status in subscription_specs:
        db.add(Subscription(
            user_id=user.id, name=name, amount=money(amount),
            billing_cycle=cycle, next_renewal=reference + timedelta(days=delta),
            category=category, status=status,
        ))

    topics = [
        ("Building a monthly budget", [
            ("user", "Help me organize my monthly budget."),
            ("assistant", "You can start with Housing, Food & groceries, Transport, and Bills. Compare category spending to each monthly limit on the Budgets page. This is sample guidance, not personal financial advice."),
            ("user", "How can I check my progress?"),
            ("assistant", "Open Budgets to see amounts spent and remaining for each category. Your transaction categories feed those totals."),
        ]),
        ("Tracking expenses", [
            ("user", "Where can I review recent spending?"),
            ("assistant", "Use Transactions to search and filter entries. Analytics groups recorded expenses by category, while the Dashboard shows recent activity."),
        ]),
        ("Savings goals", [
            ("user", "What can I do with my emergency fund goal?"),
            ("assistant", "The Savings goals page tracks your target, amount saved, and remaining progress. You can add a contribution there to update the progress bar."),
        ]),
    ]
    for index, (title, messages) in enumerate(topics):
        created = datetime.combine(reference - timedelta(days=12 - index * 3), datetime.min.time())
        conversation = AIConversation(user_id=user.id, title=title, created_at=created)
        db.add(conversation)
        db.flush()
        for message_index, (role, content) in enumerate(messages):
            db.add(AIMessage(
                user_id=user.id, conversation_id=conversation.id, role=role,
                content=content,
                created_at=created + timedelta(minutes=message_index * 2),
            ))

    db.flush()
    return user


def print_summary(db, user: User, reference: date) -> None:
    def count(model):
        return db.query(func.count(model.id)).filter(model.user_id == user.id).scalar()
    counts = {
        "wallets": count(Wallet),
        "transactions": count(Transaction),
        "budgets": count(Budget),
        "savings_goals": count(SavingsGoal),
        "calendar_events": count(CalendarEvent),
        "loans_debts": count(Loan),
        "subscriptions": count(Subscription),
        "ai_conversations": count(AIConversation),
        "ai_messages": count(AIMessage),
    }
    print("MoneyNest local demonstration dataset")
    print(f"  Email: {DEMO_EMAIL}")
    print(f"  Password: {DEMO_PASSWORD} (PUBLIC DEMO ONLY)")
    print(f"  Currency: BDT  |  Seed date: {reference.isoformat()}")
    for key, value in counts.items():
        print(f"  {key.replace('_', ' ').title()}: {value}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Create or refresh the local-only MoneyNest demo account and fictional finance records."
    )
    parser.add_argument(
        "--reset-demo", action="store_true",
        help="Explicitly delete only the existing demo user and its records, then reseed it.",
    )
    parser.add_argument(
        "--verify", action="store_true",
        help="Verify account credentials and show existing demo record counts without changing data.",
    )
    args = parser.parse_args()

    require_local_sqlite()
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        existing = db.query(User).filter(func.lower(User.email) == DEMO_EMAIL).first()
        if args.verify:
            if not existing or not verify_password(DEMO_PASSWORD, existing.password_hash):
                raise SystemExit("Demo account missing or credentials do not match. Run python seed_demo.py.")
            print_summary(db, existing, date.today())
            return
        if existing and not args.reset_demo:
            print("Demo email already exists. Keeping its data untouched.")
            print("Run 'python seed_demo.py --verify' to inspect or --reset-demo to recreate it.")
            return
        if existing and args.reset_demo:
            db.delete(existing)
            db.flush()
        user = create_demo(db, date.today())
        db.commit()
        db.refresh(user)
        if not verify_password(DEMO_PASSWORD, user.password_hash):
            raise SystemExit("Verification failed: seeded password could not be authenticated.")
        print_summary(db, user, date.today())
        print("Database is ready. Never deploy this public demo account in production.")


if __name__ == "__main__":
    main()
