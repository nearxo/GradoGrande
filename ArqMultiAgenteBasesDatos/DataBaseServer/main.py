from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_saved_charts_db
from app.routers import health, schema, query, charts

app = FastAPI(
    title="Backend Analítico de Ventas - Ollama & SQLite",
    version="1.0.0"
)

# Configuración CORS estricta para el frontend local
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_saved_charts_db()

# Incluir routers
app.include_router(health.router)
app.include_router(schema.router)
app.include_router(query.router)
app.include_router(charts.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)