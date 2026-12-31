"""Serve the Hadiyati frontend and FastAPI from one local origin.

This entrypoint is intended for Cloudflare Quick Tunnel testing. The browser
uses the tunnel origin for API calls; it never calls localhost on a visitor device.
"""
from pathlib import Path

from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

from main import app

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"


@app.middleware("http")
async def serve_frontend_and_runtime_config(request, call_next):
    if request.method == "GET" and request.url.path == "/":
        return FileResponse(FRONTEND_DIR / "index.html")

    if request.method == "GET" and request.url.path == "/config.js":
        js = """
window.HADIYATI_CONFIG = {
  API_BASE: window.location.origin,
  WHATSAPP_NUMBER: "249964643294",
  PLATFORM_NAME: "هَديّتي – Hadiyati Market"
};
"""
        return Response(content=js, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    return await call_next(request)


# Keep this mount last so API routes and /uploads remain available.
app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")