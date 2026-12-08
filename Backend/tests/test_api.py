"""End-to-end API contract tests against an isolated SQLite database."""
from datetime import date
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app, _rate_records, _rate_lock

ORIGIN = {"Origin": "http://localhost:3000"}


@pytest.fixture
def api(tmp_path):
    with _rate_lock:
        _rate_records.clear()
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}", connect_args={"check_same_thread": False})
    @event.listens_for(engine, "connect")
    def foreign_keys(connection, _):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine)
    def db():
        with session_factory() as session:
            yield session
    app.dependency_overrides[get_db] = db
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()
    engine.dispose()


def register(client, email="alex@example.com", name="Alex Rivera"):
    response = client.post("/api/v1/auth/register", json={
        "full_name": name, "email": email, "password": "StrongPassword123!",
    }, headers=ORIGIN)
    assert response.status_code == 201, response.text
    assert client.cookies.get("moneynest_session")
    return response.json()


def make(client, resource, payload):
    result = client.post(f"/api/v1/data/{resource}", json=payload, headers=ORIGIN)
    assert result.status_code == 201, result.text
    return result.json()


def patch(client, resource, item_id, payload):
    return client.patch(f"/api/v1/data/{resource}/{item_id}", json=payload, headers=ORIGIN)


def test_auth_session_and_logout(api):
    register(api)
    me = api.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "alex@example.com"
    assert api.post("/api/v1/auth/logout", headers=ORIGIN).status_code == 200
    assert api.get("/api/v1/auth/me").status_code == 401
    sign_in = api.post("/api/v1/auth/login", json={
        "email": "alex@example.com", "password": "StrongPassword123!"
    }, headers=ORIGIN)
    assert sign_in.status_code == 200
    assert "access_token" not in sign_in.json()
    assert api.get("/api/v1/auth/me").status_code == 200


def test_unsafe_cookie_requests_require_allowed_origin(api):
    register(api)
    r = api.post("/api/v1/data/wallets", json={"name": "Pocket"})
    assert r.status_code == 403
    assert api.post("/api/v1/data/wallets", json={"name": "Pocket"}, headers=ORIGIN).status_code == 201
    assert api.post("/api/v1/data/wallets", json={"name": "Pocket"}, headers={"Origin": "https://evil.example"}).status_code == 403


def test_decimal_wallet_balances_transfers(api):
    register(api)
    first = make(api, "wallets", {"name": "Current", "opening_balance": "0.00"})
    second = make(api, "wallets", {"name": "Savings", "opening_balance": "0.00"})
    for amount in ["0.10", "0.20", "0.30"]:
        make(api, "transactions", {"title": "Salary", "type": "income", "amount": amount, "wallet_id": first["id"]})
    tx = make(api, "transactions", {"title": "Transfer", "type": "transfer", "amount": "0.25", "wallet_id": first["id"], "transfer_to_wallet_id": second["id"]})
    balance = {r["id"]: r["balance"] for r in api.get("/api/v1/data/wallets").json()}
    assert balance[first["id"]] == pytest.approx(.35)
    assert balance[second["id"]] == pytest.approx(.25)
    result = api.get("/api/v1/dashboard").json()
    assert result["income"] == pytest.approx(.60)
    assert result["expenses"] == 0
    assert patch(api, "transactions", tx["id"], {"type": "expense", "category": "Food & groceries"}).status_code == 200
    updated = api.get("/api/v1/data/transactions").json()[0]
    assert updated["transfer_to_wallet_id"] is None
    balance2 = {r["id"]: r["balance"] for r in api.get("/api/v1/data/wallets").json()}
    assert balance2[second["id"]] == 0


@pytest.mark.parametrize("payload", [
    {"title": "Oops", "type": "transfer", "amount": 50},
    {"title": "Oops", "type": "unknown", "amount": 50},
    {"title": "Oops", "type": "expense", "amount": -1},
    {"title": "Oops", "type": "expense", "amount": "0.001"},
    {"title": "Oops", "type": "expense", "amount": "NaN"},
    {"title": "Oops", "type": "expense", "amount": 2, "date": "2026-02-30"},
    {"title": "Oops", "type": "expense", "amount": 2, "unlisted_field": 1},
])
def test_invalid_transactions(api, payload):
    register(api)
    result = api.post("/api/v1/data/transactions", json=payload, headers=ORIGIN)
    assert result.status_code == 422, result.text


def test_wallet_guard_and_multiuser_isolation(api):
    register(api)
    wallet = make(api, "wallets", {"name": "Private", "opening_balance": 120})
    tx = make(api, "transactions", {"title": "Lunch", "amount": 10, "type": "expense", "wallet_id": wallet["id"]})
    assert api.delete(f"/api/v1/data/wallets/{wallet['id']}", headers=ORIGIN).status_code == 409
    other = TestClient(app, headers=ORIGIN)
    try:
        register(other, "other@example.com")
        assert other.get("/api/v1/data/wallets").json() == []
        assert other.get(f"/api/v1/data/wallets/{wallet['id']}").status_code == 404
        assert other.patch(f"/api/v1/data/transactions/{tx['id']}", json={"amount": 1}).status_code == 404
        assert other.delete(f"/api/v1/data/transactions/{tx['id']}").status_code == 404
        assert other.post("/api/v1/data/transactions", json={
            "title": "Hack", "amount": 1, "type": "transfer",
            "wallet_id": wallet["id"], "transfer_to_wallet_id": wallet["id"] + 1
        }).status_code in (404, 422)
    finally:
        other.close()


def test_budget_current_month_and_duplicate_guard(api):
    register(api)
    month = date.today().strftime("%Y-%m")
    budget = make(api, "budgets", {"name": "Food", "category": "Food & groceries", "amount": "100.00", "month": month})
    make(api, "transactions", {"title": "Milk", "type": "expense", "amount": "20.30", "category": "Food & groceries", "date": date.today().isoformat()})
    fetched = api.get("/api/v1/data/budgets").json()[0]
    assert fetched["spent"] == 20.30
    assert fetched["remaining"] == 79.70
    assert api.post("/api/v1/data/budgets", json={
        "name": "Duplicate", "category": "Food & groceries", "amount": 200, "month": month
    }, headers=ORIGIN).status_code == 409
    assert patch(api, "budgets", budget["id"], {"amount": 120}).status_code == 200
    assert api.post("/api/v1/data/budgets", json={
        "name": "Unsupported", "category": "Housing", "amount": 50, "period": "weekly"
    }, headers=ORIGIN).status_code == 422


def test_goal_contribution_and_loan_repayment(api):
    register(api)
    wallet = make(api, "wallets", {"name": "Cash", "opening_balance": 500})
    goal = make(api, "savings-goals", {"name": "New laptop", "target_amount": 150, "current_amount": 0})
    contribution = api.post(f"/api/v1/data/savings-goals/{goal['id']}/contribute", json={"amount": 25.10}, headers=ORIGIN)
    assert contribution.status_code == 200
    assert contribution.json()["current_amount"] == 25.10
    loan = make(api, "loans-debts", {"name": "Borrowed", "principal": 100, "type": "borrowed"})
    repaid = api.post(f"/api/v1/data/loans-debts/{loan['id']}/repay", json={"amount": 100, "wallet_id": wallet["id"]}, headers=ORIGIN)
    assert repaid.status_code == 200
    assert repaid.json()["outstanding_amount"] == 0
    assert repaid.json()["status"] == "paid"
    assert api.get("/api/v1/data/wallets").json()[0]["balance"] == 400
    assert api.post(f"/api/v1/data/loans-debts/{loan['id']}/repay", json={"amount": 1}, headers=ORIGIN).status_code == 422


def test_account_currency_requires_fresh_ledger(api):
    register(api)
    assert api.patch("/api/v1/settings", json={"full_name": "Alex Rivera", "currency": "USD", "language": "English"}, headers=ORIGIN).status_code == 200
    assert api.get("/api/v1/settings").json()["currency"] == "USD"
    assert api.post("/api/v1/data/wallets", json={"name": "Mixed", "currency": "BDT"}, headers=ORIGIN).status_code == 422
    make(api, "wallets", {"name": "USD wallet"})
    assert api.patch("/api/v1/settings", json={"full_name": "Alex Rivera", "currency": "EUR", "language": "English"}, headers=ORIGIN).status_code == 409


def test_reports_ai_and_password_reset_do_not_expose_tokens(api):
    register(api)
    a = api.get("/api/v1/analytics").json()
    assert a["period"] == "all-time"
    assert api.get("/api/v1/financial-health").json()["score"] == 0
    r = api.post("/api/v1/ai/chat", json={"message": "How can I save?"}, headers=ORIGIN)
    assert r.status_code == 200
    thread = r.json()["conversation_id"]
    assert api.get(f"/api/v1/ai/conversations/{thread}").status_code == 200
    assert api.delete(f"/api/v1/ai/conversations/{thread}", headers=ORIGIN).status_code == 200
    assert api.get(f"/api/v1/ai/conversations/{thread}").status_code == 404
    forgot = api.post("/api/v1/auth/forgot-password", json={"email": "alex@example.com"}, headers=ORIGIN)
    assert forgot.status_code == 200
    assert "token" not in forgot.text.lower()


def test_health(api):
    assert api.get("/health").json()["status"] == "ok"

def test_optional_form_fields_can_be_blank_without_database_errors(api):
    """The browser intentionally submits null for blank optional controls."""
    register(api)
    wallet = make(api, "wallets", {
        "name": "Cash", "type": None, "institution": None,
        "opening_balance": None, "currency": "BDT",
    })
    assert wallet["opening_balance"] == 0
    tx = make(api, "transactions", {
        "title": "Lunch", "type": "expense", "amount": "12.30", "category": None,
        "wallet_id": wallet["id"], "transfer_to_wallet_id": None,
        "date": None, "notes": None,
    })
    assert tx["category"] == "Other" and tx["date"]
    goal = make(api, "savings-goals", {
        "name": "Vacation", "target_amount": "300", "current_amount": None, "target_date": None,
    })
    assert goal["current_amount"] == 0
    loan = make(api, "loans-debts", {
        "name": "Loan", "type": "borrowed", "principal": "100",
        "outstanding_amount": None, "interest_rate": None, "due_date": None,
        "status": "active",
    })
    assert loan["outstanding_amount"] == 100 and loan["interest_rate"] == 0
    event = make(api, "calendar", {
        "title": "Rent reminder", "type": "reminder", "amount": None,
        "due_date": date.today().isoformat(), "status": "upcoming", "notes": None,
    })
    assert event["amount"] == 0
    sub = make(api, "subscriptions", {
        "name": "Spotify", "amount": "9.50", "billing_cycle": None,
        "next_renewal": date.today().isoformat(), "category": None, "status": None,
    })
    assert sub["billing_cycle"] == "monthly" and sub["category"] == "Subscription"
    budget = make(api, "budgets", {
        "name": "Misc", "amount": "40", "category": None,
        "period": None, "month": date.today().strftime("%Y-%m"),
    })
    assert budget["category"] == "Other"
    patched = patch(api, "loans-debts", loan["id"], {
        "outstanding_amount": None, "interest_rate": None,
    })
    assert patched.status_code == 200, patched.text
    assert patched.json()["outstanding_amount"] == 100


def test_every_resource_create_update_delete(api):
    """All workspace CRUD modules have live API operations."""
    register(api)
    sample = {
        "wallets": {"name": "Bank"},
        "transactions": {"title": "Pay", "type": "income", "amount": "125"},
        "budgets": {"name": "Groceries", "amount": "250", "category": "Food & groceries"},
        "savings-goals": {"name": "Emergency fund", "target_amount": "500"},
        "calendar": {"title": "Renewal", "due_date": "2026-12-25"},
        "loans-debts": {"name": "Friend", "principal": "200"},
        "subscriptions": {"name": "Cloud storage", "amount": "10", "next_renewal": "2026-12-20"},
    }
    for resource, body in sample.items():
        row = make(api, resource, body)
        assert row["id"] > 0
        assert api.get(f"/api/v1/data/{resource}/{row['id']}").status_code == 200
        key = "title" if resource in {"calendar", "transactions"} else "name"
        new_value = "Updated item"
        updated = patch(api, resource, row["id"], {key: new_value})
        assert updated.status_code == 200, (resource, updated.text)
        assert updated.json()[key] == new_value
        assert api.delete(f"/api/v1/data/{resource}/{row['id']}", headers=ORIGIN).status_code == 200
        assert api.get(f"/api/v1/data/{resource}/{row['id']}").status_code == 404
