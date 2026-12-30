"""Cloudflare Python Worker entrypoint for the Hadiyati FastAPI backend."""
import asyncio
import mimetypes
import os
import sys
from urllib.parse import unquote, urlparse

from workers import Response, WorkerEntrypoint, asgi

os.environ["CLOUDFLARE_WORKERS"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

_app = None
_init_lock = asyncio.Lock()
_request_lock = asyncio.Lock()


def _load_worker_environment(env):
    # Worker bindings/secrets are exposed through env, not os.environ.
    for name in (
        "SECRET_KEY",
        "SUPERADMIN_EMAIL",
        "SUPERADMIN_PASSWORD",
        "SUPERADMIN_PHONE",
        "ALLOWED_ORIGINS",
        "AUTO_INIT_DB",
    ):
        value = getattr(env, name, None)
        if value is not None:
            os.environ[name] = str(value)

    os.environ.setdefault("AUTO_INIT_DB", "false")

    required = ("SECRET_KEY", "SUPERADMIN_EMAIL", "SUPERADMIN_PASSWORD")
    missing = [name for name in required if not os.environ.get(name)]
    if missing:
        raise RuntimeError(
            "Add these Worker secrets before deploying: " + ", ".join(missing)
        )


async def _get_app(env):
    global _app
    if _app is not None:
        return _app

    async with _init_lock:
        if _app is not None:
            return _app

        _load_worker_environment(env)

        # This entrypoint lives beside main.py and its supporting modules.
        import database
        database.configure_for_hyperdrive(env.HYPERDRIVE)

        import main as api
        api.engine = database.engine
        api.app.state.r2_bucket = env.HADIYATI_UPLOADS
        api.app.state.cloudflare_workers = True
        _app = api.app
        return _app


class Default(WorkerEntrypoint):
    async def fetch(self, request):
        app = await _get_app(self.env)
        parsed = urlparse(request.url)

        # R2 objects are served directly, avoiding ephemeral Worker filesystems.
        if parsed.path.startswith("/uploads/"):
            key = unquote(parsed.path[len("/uploads/"):])
            if not key or "/" in key or ".." in key:
                return Response("Not found", status=404)

            obj = await self.env.HADIYATI_UPLOADS.get(key)
            if obj is None:
                return Response("Not found", status=404)

            content_type = mimetypes.guess_type(key)[0] or "application/octet-stream"
            return Response(
                obj.body,
                status=200,
                headers={
                    "Content-Type": content_type,
                    "Cache-Control": "public, max-age=31536000, immutable",
                    "X-Content-Type-Options": "nosniff",
                },
            )

        # PyMySQL is synchronous. Serialize API requests per isolate as advised
        # by the Cloudflare Python Workers Hyperdrive documentation.
        async with _request_lock:
            return await asgi.fetch(app, request.js_object, self.env)
