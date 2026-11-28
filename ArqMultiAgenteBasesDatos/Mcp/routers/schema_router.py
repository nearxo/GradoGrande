import json
from fastapi import APIRouter
from models.schemas import ChatRequest, ChatResponse, DatabaseSchema, SchemaChatResponse
from services.db_schema_service import fetch_database_schema_from_server
from services.ollama_service import ask_ollama

router = APIRouter(tags=["MCP & Esquema"])


@router.get(
    "/api/mcp/schema",
    response_model=DatabaseSchema,
    summary="Obtiene el esquema de la base de datos"
)
def get_mcp_schema():
    return fetch_database_schema_from_server()


@router.post("/api/query", response_model=ChatResponse, summary="Pregunta a Ollama")
@router.post("/api/mcp/chat", response_model=ChatResponse, summary="Pregunta a Ollama")
def query_ollama(payload: ChatRequest):
    response = ask_ollama(payload.prompt)
    return {"response": response, "status": "success"}


@router.post(
    "/api/mcp/chat/schema",
    response_model=SchemaChatResponse,
    summary="Pregunta a Ollama con el esquema como contexto"
)
def query_database(payload: ChatRequest):
    schema = fetch_database_schema_from_server()

    system_prompt = f"""
    Eres un asistente experto en bases de datos SQLite.

    Este es el esquema actual de la base de datos en formato JSON:

    {json.dumps(schema, ensure_ascii=False, indent=2)}

    Usa exclusivamente los nombres de tablas, columnas y relaciones presentes
    en este esquema. No inventes tablas, columnas ni valores de datos.
    Este servicio solo proporciona metadatos del esquema; no ejecuta consultas
    ni lee filas de la base de datos. Si la pregunta requiere valores de datos,
    indícalo claramente.
    """

    response = ask_ollama(payload.prompt, system_prompt)
    return {
        "response": response,
        "schema_used": schema,
        "status": "success",
    }