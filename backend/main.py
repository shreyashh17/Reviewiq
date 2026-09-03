from fastapi import FastAPI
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
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

@app.get("/")
def root_endpoint():
    return {
        "app": "ReviewIQ – AI-Based Product Review Analysis & Purchase Decision System",
        "tagline": "Don't Read 1,000 Reviews. Let AI Understand Them.",
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
