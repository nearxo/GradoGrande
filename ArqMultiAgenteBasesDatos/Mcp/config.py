import os

OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3")
DB_SERVER_SCHEMA_URL = os.getenv(
    "DB_SERVER_SCHEMA_URL",
    "http://localhost:8000/api/schema/visualizer"
)
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8001"))