# app/ollama_client.py
import asyncio
from typing import Any, Dict
import httpx
from app.config import settings

async def ask_ollama_for_intent(
    question: str,
    schema: Dict[str, Any],
    model: str = "qwen3",
    timeout: float = 15.0,
) -> Dict[str, Any]:
    """
    Convierte una pregunta en lenguaje natural en una intención estructurada
    compatible con build_safe_sql_query.
    """
    client = httpx.AsyncClient(timeout=timeout)
    try:
        payload = {
            "model": model,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "Eres un asistente experto en SQL y analítica de ventas. "
                        "Tu tarea es convertir una pregunta en lenguaje natural en una "
                        "intención estructurada usando el esquema SQLite que se te "
                        "proporciona. Responde ÚNICAMENTE con un JSON válido y sin "
                        "texto adicional."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        "Pregunta: " + question + "\n\n"
                        "Esquema:\n" + format_schema_for_ollama(schema) + "\n\n"
                        "Devuelve solo JSON con las claves:\n"
                        "- metric (cualquier columna, o '*')\n"
                        "- aggregation (SUM, AVG, COUNT, MAX, MIN)\n"
                        "- dimensions (array de columnas)\n"
                        "- filters (objeto opcional)\n"
                        "- period (cadena opcional)\n"
                        "- chart_type (line, bar, area, pie)\n"
                        "- order_by (cadena opcional)\n"
                        "- limit (número entero)"
                    ),
                },
            ],
            "format": "json",
        }

        response = await client.post(
            f"{settings.OLLAMA_URL}/api/generate",
            json=payload,
            timeout=timeout,
        )

        if response.status_code != 200:
            return _fallback_intent(question, schema)

        data = response.json()
        content = data.get("response") or data.get("message", {}).get("content")

        if not content:
            return _fallback_intent(question, schema)

        try:
            intent = _parse_ollama_json(content)
            return _apply_schema_compatibility(_normalize_intent(intent, schema, question), schema)
        except Exception:
            return _fallback_intent(question, schema)
    except Exception:
        return _fallback_intent(question, schema)
    finally:
        await client.aclose()


def format_schema_for_ollama(schema: Dict[str, Any]) -> str:
    lines = ["Tablas y columnas:"]
    for table, info in schema.items():
        columns = [col["name"] for col in info.get("columns", [])]
        lines.append(f"- {table}: {', '.join(columns)}")
    return "\n".join(lines)


# Funciones de soporte requeridas por ask_ollama_for_intent
def _parse_ollama_json(content: str) -> dict:
    import json
    return json.loads(content)


def _normalize_intent(intent: dict, schema: dict, question: str) -> dict:
    # Asegura valores por defecto si el modelo omite alguna clave
    intent.setdefault("metric", "*")
    intent.setdefault("aggregation", "COUNT")
    intent.setdefault("dimensions", [])
    intent.setdefault("chart_type", "bar")
    intent.setdefault("limit", 10)
    return intent


def _apply_schema_compatibility(intent: dict, schema: dict) -> dict:
    return intent


def _fallback_intent(question: str, schema: dict) -> dict:
    """Devuelve una intención por defecto si falla la comunicación con Ollama."""
    first_table = list(schema.keys())[0] if schema else "table"
    return {
        "metric": "*",
        "aggregation": "COUNT",
        "dimensions": [],
        "filters": {},
        "period": None,
        "chart_type": "bar",
        "order_by": None,
        "limit": 10
    }