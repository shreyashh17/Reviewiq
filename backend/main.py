import os
import secrets
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from seed_data import seed_database_if_empty
from routes.products import router as products_router
from routes.reviews import router as reviews_router
from routes.recommend import router as recommend_router
from routes.search import router as search_router
from routes.chat import router as chat_router
from routes.analytics import router as analytics_router
from routes.admin import router as admin_router

app = FastAPI(
    title="ReviewIQ API",
    description="AI-Based Product Review Analysis & Purchase Decision System API",
    version="1.0.0"
)

# Enable CORS for frontend Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Protect shared dataset and model mutations on public deployments.
@app.middleware("http")
async def protect_admin_writes(request: Request, call_next):
    path = request.url.path.rstrip("/")
    protected = path.startswith("/api/admin/") or path in {"/api/reviews/upload", "/api/reviews/amazon-import"}
    if protected and request.method not in {"GET", "HEAD", "OPTIONS"} and os.getenv("REVIEWIQ_PUBLIC_DEPLOYMENT") == "1":
        key = os.getenv("REVIEWIQ_ADMIN_KEY", "")
        supplied = request.headers.get("X-Admin-Key", "")
        if not key or not secrets.compare_digest(supplied, key):
            return JSONResponse({"detail": "Administrator key required."}, status_code=403)
    return await call_next(request)

# Include Routers
app.include_router(products_router)
app.include_router(reviews_router)
app.include_router(recommend_router)
app.include_router(search_router)
app.include_router(chat_router)
app.include_router(analytics_router)
app.include_router(admin_router)

@app.on_event("startup")
def startup_event():
    print("[Startup] Initializing ReviewIQ Backend Services...")
    prod_count, rev_count = seed_database_if_empty()
    print(f"[Startup] ReviewIQ Ready! Serving {prod_count} products and {rev_count} reviews.")

@app.get("/healthz")
def health_check():
    return {"status": "ok"}

@app.get("/api")
def root_endpoint():
    return {
        "app": "ReviewIQ – AI-Based Product Review Analysis & Purchase Decision System",
        "tagline": "Don't Read 1,000 Reviews. Let AI Understand Them.",
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs"
    }

# Vite output is served on the same origin in production.
frontend_dist = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if (frontend_dist / "index.html").is_file():
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
else:
    app.add_api_route("/", root_endpoint, methods=["GET"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
