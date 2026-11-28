from fastapi import APIRouter, HTTPException
from app.database import get_db_connection, settings
import httpx

router = APIRouter(prefix="/api", tags=["Health"])

@router.get("/health")
async def health_check():
    db_status = "ok"
    try:
        conn = get_db_connection()
        conn.close()
    except Exception as e:
        db_status = f"error: {str(e)}"

    ollama_status = "ok"
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get(f"{settings.OLLAMA_URL}/api/tags")
            if resp.status_code != 200:
                ollama_status = "unhealthy"
    except Exception:
        ollama_status = "offline"

    return {
        "status": "healthy" if db_status == "ok" and ollama_status == "ok" else "degraded",
        "database": db_status,
        "ollama": ollama_status,
        "model": settings.OLLAMA_MODEL
    }