from fastapi import APIRouter, HTTPException
from app.database import get_db_connection, inspect_database_schema
from app.models import QueryRequest, ChartResponse, SeriesConfig
from app.ollama_client import ask_ollama_for_intent
from app.query_builder import build_safe_sql_query

router = APIRouter(prefix="/api", tags=["Query"])

@router.post("/chart/query", response_model=ChartResponse)
async def query_chart(req: QueryRequest):
    schema = inspect_database_schema()
    if not schema:
        raise HTTPException(status_code=400, detail="La base de datos está vacía o no contiene tablas.")
    
    # 1. Obtener intención estructurada desde Qwen3 (Ollama)
    try:
        intent = await ask_ollama_for_intent(req.question, schema)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error al procesar con Ollama: {str(e)}")
    
    # 2. Construir SQL seguro basado en el esquema real
    try:
        sql_query, params = build_safe_sql_query(intent, schema)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error construyendo consulta analítica: {str(e)}")
    
    # 3. Ejecutar consulta en SQLite (solo lectura)
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(sql_query, params)
        rows = cursor.fetchall()
        
        if not rows:
            data = []
        else:
            data = [dict(row) for row in rows]
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error ejecutando consulta SQL: {str(e)}")
    finally:
        conn.close()
    
    # 4. Mapear al contrato del gráfico
    x_key = intent.dimensions[0] if intent.dimensions else "categoria"
    y_key = "metric_value"
    
    # Normalizar llaves en los datos devueltos si la columna seleccionada cambió
    formatted_data = []
    for row in data:
        new_row = {}
        for k, v in row.items():
            if k == "metric_value":
                new_row[intent.metric if intent.metric != "*" else "total"] = v
            else:
                new_row[k] = v
        formatted_data.append(new_row)
        
    actual_y_key = intent.metric if intent.metric != "*" else "total"

    return ChartResponse(
        title=req.question,
        chart_type=intent.chart_type,
        x_key=x_key,
        y_keys=[actual_y_key],
        series=[SeriesConfig(key=actual_y_key, label=actual_y_key.capitalize())],
        data=formatted_data,
        x_label=x_key.capitalize(),
        y_label=actual_y_key.capitalize(),
        currency="COP",
        summary=f"Se obtuvieron {len(formatted_data)} registros reales de la base de datos."
    )