"""Run local demo API checks: python verify_demo.py

Requires requirements-dev.txt (FastAPI's TestClient / httpx).
Does not modify saved records; public demo credentials are test-only.
"""
from fastapi.testclient import TestClient
from sqlalchemy import func

from app.database import SessionLocal
from app.main import app
from app.models import AIConversation, AIMessage, Budget, CalendarEvent, Loan, SavingsGoal, Subscription, Transaction, User, Wallet
from app.security import verify_password

EMAIL = "durgam@gmail.com"
PASSWORD = "12345678"

def main() -> None:
    models = {
        "Wallets": Wallet,
        "Transactions": Transaction,
        "Budgets": Budget,
        "Savings goals": SavingsGoal,
        "Money calendar": CalendarEvent,
        "Loans & debts": Loan,
        "Subscriptions": Subscription,
        "NestAI conversations": AIConversation,
        "NestAI messages": AIMessage,
    }
    with SessionLocal() as session:
        user = session.query(User).filter(User.email == EMAIL).one()
        assert verify_password(PASSWORD, user.password_hash), "Demo login credentials failed"
        for name, model in models.items():
            count = session.query(func.count(model.id)).filter(model.user_id == user.id).scalar()
            assert count > 0, f"No {name} demo data"
            print(f"{name}: {count}")

    with TestClient(app) as client:
        response = client.post("/api/v1/auth/login", json={"email": EMAIL, "password": PASSWORD})
        assert response.status_code == 200, (response.status_code, response.text)
        assert client.get("/api/v1/auth/me").json()["email"] == EMAIL
        for slug in ("wallets", "transactions", "budgets", "savings-goals", "calendar", "loans-debts", "subscriptions"):
            response = client.get(f"/api/v1/data/{slug}")
            assert response.status_code == 200 and len(response.json()) > 0, (slug, response.status_code)
        dashboard = client.get("/api/v1/dashboard").json()
        analytics = client.get("/api/v1/analytics").json()
        health = client.get("/api/v1/financial-health").json()
        threads = client.get("/api/v1/ai/conversations").json()
        assert dashboard["income"] > 0 and dashboard["expenses"] > 0
        assert len(dashboard["monthly"]) == 6
        assert dashboard["budgets"] and dashboard["goals"] and dashboard["upcoming"]
        assert len(analytics["categories"]) > 0
        assert health["score"] > 0
        assert len(threads) > 0
        detail = client.get(f"/api/v1/ai/conversations/{threads[0]['id']}")
        assert detail.status_code == 200 and len(detail.json()["messages"]) > 0

    print("\nDemo authentication and API smoke tests PASSED.")

if __name__ == "__main__":
    main()
