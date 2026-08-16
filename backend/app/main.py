from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.routes import auth_routes, menu_routes, order_routes, table_routes, service_routes
from app.database import seed_database
import uvicorn

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize seed database on startup
    await seed_database()
    yield

app = FastAPI(
    title="FOODBUDDY API",
    description="Smart Restaurant Dine-in POS & Kitchen Display API",
    version="1.0.0",
    lifespan=lifespan
)

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
app.include_router(menu_routes.router, prefix="/api/menu", tags=["menu"])
app.include_router(order_routes.router, prefix="/api/orders", tags=["orders"])
app.include_router(table_routes.router, prefix="/api/tables", tags=["tables"])
app.include_router(service_routes.router, prefix="/api/services", tags=["services"])

@app.get("/")
def read_root():
    return {
        "app": "FOODBUDDY API",
        "status": "online",
        "message": "Welcome to FOODBUDDY API"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
