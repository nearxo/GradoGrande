from fastapi import APIRouter
from config import OLLAMA_MODEL
from models.schemas import HealthResponse, ServerStatusResponse
from services.ollama_service import check_ollama_connection

router = APIRouter(tags=["Estado"])


@router.get("/", response_model=ServerStatusResponse, summary="Estado básico del servidor")
def root():
    return {
        "status": "online",
        "server": "MCP Ollama",
        "model": OLLAMA_MODEL,
    }


@router.get("/api/health", response_model=HealthResponse, summary="Comprueba la conexión con Ollama")
def health():
    check_ollama_connection()
    return {
        "status": "online",
        "ollama": "connected",
        "model": OLLAMA_MODEL,
    }