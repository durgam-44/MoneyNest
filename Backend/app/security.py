"""Password hashing, signed session cookies, and user-scoped authentication."""
import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time

from fastapi import Depends, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .database import get_db
from .models import User

logger = logging.getLogger("moneynest.security")
IS_PRODUCTION = os.getenv("APP_ENV", "development").lower() == "production"
COOKIE_SECURE = IS_PRODUCTION or os.getenv("COOKIE_SECURE", "false").lower() == "true"
COOKIE_NAME = "moneynest_session"
TOKEN_SECONDS = max(5, min(int(os.getenv("ACCESS_TOKEN_MINUTES", "120")), 1440)) * 60
FRONTEND_ORIGINS = {
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
}

_secret = os.getenv("JWT_SECRET", "").strip()
if IS_PRODUCTION and (len(_secret) < 32 or _secret.startswith(("change-", "replace-", "local-"))):
    raise RuntimeError("Set JWT_SECRET to a unique, random string of at least 32 characters in production.")
if not _secret:
    _secret = secrets.token_urlsafe(48)
    logger.warning("JWT_SECRET not configured: using an ephemeral DEVELOPMENT key; sessions expire on restart.")
JWT_SECRET = _secret.encode("utf-8")

bearer = HTTPBearer(auto_error=False)


def _b64(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _unb64(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 390000)
    return f"pbkdf2_sha256$390000${salt.hex()}${digest.hex()}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        parts = encoded.split("$")
        if len(parts) == 3:  # Backward compatibility for existing 310k-iteration passwords.
            algorithm, salt_hex, digest_hex = parts
            iterations = 310000
        elif len(parts) == 4:
            algorithm, iteration_text, salt_hex, digest_hex = parts
            iterations = int(iteration_text)
        else:
            return False
        if algorithm != "pbkdf2_sha256" or not 100000 <= iterations <= 1000000:
            return False
        actual = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt_hex), iterations)
        return hmac.compare_digest(actual, bytes.fromhex(digest_hex))
    except (ValueError, TypeError, OverflowError):
        return False


def _password_version(password_hash: str) -> str:
    return _b64(hmac.new(JWT_SECRET, password_hash.encode(), hashlib.sha256).digest()[:16])


def create_access_token(user: User) -> str:
    now = int(time.time())
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = _b64(json.dumps({
        "iss": "moneynest", "sub": str(user.id), "iat": now,
        "exp": now + TOKEN_SECONDS, "pwdv": _password_version(user.password_hash)
    }, separators=(",", ":")).encode())
    raw = f"{header}.{payload}".encode()
    signature = _b64(hmac.new(JWT_SECRET, raw, hashlib.sha256).digest())
    return f"{header}.{payload}.{signature}"


def _decode_token(token: str) -> dict:
    try:
        header, payload, signature = token.split(".")
        if len(token) > 4096:
            raise ValueError("oversized")
        meta = json.loads(_unb64(header))
        if meta != {"alg": "HS256", "typ": "JWT"}:
            raise ValueError("unsupported algorithm")
        expected = _b64(hmac.new(JWT_SECRET, f"{header}.{payload}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            raise ValueError("bad signature")
        data = json.loads(_unb64(payload))
        now = int(time.time())
        if data.get("iss") != "moneynest" or not isinstance(data.get("sub"), str):
            raise ValueError("invalid issuer or subject")
        if int(data.get("exp", 0)) <= now or int(data.get("iat", 0)) > now + 30:
            raise ValueError("expired or future token")
        user_id = int(data["sub"])
        if user_id < 1 or not isinstance(data.get("pwdv"), str):
            raise ValueError("invalid user")
        return data
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        raise ValueError("invalid token") from exc


def set_session_cookie(response: Response, user: User) -> None:
    response.set_cookie(
        key=COOKIE_NAME, value=create_access_token(user), max_age=TOKEN_SECONDS,
        httponly=True, secure=COOKIE_SECURE, samesite="lax", path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(key=COOKIE_NAME, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    # Authorization header remains available to trusted API clients.
    token = credentials.credentials if credentials else request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Please sign in to continue.")
    if not credentials and request.method in {"POST", "PATCH", "PUT", "DELETE"}:
        # Cookie-based mutations must come from the configured frontend origin.
        # Bearer-based API integrations don't have this CSRF exposure.
        origin = request.headers.get("origin", "").rstrip("/")
        if origin not in FRONTEND_ORIGINS:
            raise HTTPException(status_code=403, detail="Request origin is not allowed.")
    try:
        data = _decode_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Your session is invalid or expired. Please sign in again.") from exc
    user = db.query(User).filter(User.id == int(data["sub"])).first()
    if not user or not hmac.compare_digest(data["pwdv"], _password_version(user.password_hash)):
        raise HTTPException(status_code=401, detail="Your session is invalid or expired. Please sign in again.")
    return user
