import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Optional

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

import models
from database import get_db

_ENVIRONMENT = os.getenv("ENVIRONMENT", "development").strip().lower()
_SECRET_KEY = os.getenv("SECRET_KEY", "")
if _ENVIRONMENT == "production" and len(_SECRET_KEY) < 32:
    raise RuntimeError("Production requires a SECRET_KEY of at least 32 characters.")
SECRET_KEY = _SECRET_KEY or "local-development-only-change-before-deploy-32chars"
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, expected = stored_hash.split("$", 1)
    except ValueError:
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return hmac.compare_digest(digest, expected)


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(text: str) -> bytes:
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + padding)


def create_access_token(user_id: int, role: str, email: str) -> str:
    header = _b64url(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    payload = _b64url(
        json.dumps(
            {
                "sub": user_id,
                "role": role,
                "email": email,
                "exp": int(time.time()) + TOKEN_TTL_SECONDS,
            }
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    sig = _b64url(hmac.new(SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256).digest())
    return f"{header}.{payload}.{sig}"


def decode_access_token(token: str) -> Optional[dict]:
    try:
        header, payload, sig = token.split(".")
        signing_input = f"{header}.{payload}".encode("ascii")
        expected_sig = _b64url(hmac.new(SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected_sig):
            return None
        data = json.loads(_b64url_decode(payload).decode("utf-8"))
        if data.get("exp", 0) < int(time.time()):
            return None
        return data
    except Exception:
        return None


def get_optional_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> Optional[models.User]:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    data = decode_access_token(token)
    if not data:
        return None
    return db.query(models.User).filter(models.User.id == data.get("sub"), models.User.is_active == True).first()


def get_current_user(user: Optional[models.User] = Depends(get_optional_user)) -> models.User:
    if not user:
        raise HTTPException(status_code=401, detail="يرجى تسجيل الدخول أولاً")
    return user


def require_roles(*allowed_roles: str):
    def _dep(user: models.User = Depends(get_current_user)) -> models.User:
        if user.role not in allowed_roles:
            raise HTTPException(status_code=403, detail="ليس لديك صلاحية لتنفيذ هذا الإجراء")
        return user

    return _dep


def has_permission(user: models.User, perm: str) -> bool:
    if user.role in ("super_admin", "admin"):
        return True
    if user.role != "staff":
        return False
    try:
        perms = json.loads(user.permissions_json or '["orders"]')
        return isinstance(perms, list) and perm in perms
    except Exception:
        return perm == "orders"


def require_permission(perm: str):
    def _dep(user: models.User = Depends(get_current_user)) -> models.User:
        if not has_permission(user, perm):
            raise HTTPException(status_code=403, detail="ليس لديك صلاحية لتنفيذ هذا الإجراء")
        return user

    return _dep
