from fastapi import APIRouter, HTTPException
from datetime import datetime
import json
from app.database import get_db_connection, settings
from app.models import SavedChartCreate, SavedChartUpdate, SavedChartResponse

router = APIRouter(prefix="/api", tags=["Saved Charts"])

@router.post("/charts", response_model=SavedChartResponse)
def create_chart(payload: SavedChartCreate):
    conn = sqlite3_conn = sqlite3_connect_write()
    now = datetime.utcnow().isoformat()
    try:
        cursor = sqlite3_conn.cursor()
        cursor.execute(
            "INSERT INTO saved_charts (id, name, config, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
            (payload.id, payload.name, json.dumps(payload.config), now, now)
        )
        sqlite3_conn.commit()
        return SavedChartResponse(
            id=payload.id,
            name=payload.name,
            config=payload.config,
            created_at=now,
            updated_at=now
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        sqlite3_conn.close()

@router.get("/charts", response_model=list[SavedChartResponse])
def list_charts():
    conn = sqlite3_connect_write()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, config, created_at, updated_at FROM saved_charts")
        rows = cursor.fetchall()
        results = []
        for row in rows:
            results.append(SavedChartResponse(
                id=row["id"],
                name=row["name"],
                config=json.loads(row["config"]),
                created_at=row["created_at"],
                updated_at=row["updated_at"]
            ))
        return results
    finally:
        conn.close()

@router.get("/charts/{chart_id}", response_model=SavedChartResponse)
def get_chart(chart_id: str):
    conn = sqlite3_connect_write()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, config, created_at, updated_at FROM saved_charts WHERE id = ?", (chart_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Gráfico guardado no encontrado.")
        return SavedChartResponse(
            id=row["id"],
            name=row["name"],
            config=json.loads(row["config"]),
            created_at=row["created_at"],
            updated_at=row["updated_at"]
        )
    finally:
        conn.close()

@router.put("/charts/{chart_id}", response_model=SavedChartResponse)
def update_chart(chart_id: str, payload: SavedChartUpdate):
    conn = sqlite3_connect_write()
    now = datetime.utcnow().isoformat()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, config, created_at FROM saved_charts WHERE id = ?", (chart_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Gráfico guardado no encontrado.")
        
        name = payload.name if payload.name is not None else row["name"]
        config = json.dumps(payload.config) if payload.config is not None else row["config"]
        
        cursor.execute(
            "UPDATE saved_charts SET name = ?, config = ?, updated_at = ? WHERE id = ?",
            (name, config, now, chart_id)
        )
        conn.commit()
        return SavedChartResponse(
            id=chart_id,
            name=name,
            config=json.loads(config),
            created_at=row["created_at"],
            updated_at=now
        )
    finally:
        conn.close()

@router.delete("/charts/{chart_id}")
def delete_chart(chart_id: str):
    conn = sqlite3_connect_write()
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM saved_charts WHERE id = ?", (chart_id,))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Gráfico guardado no encontrado.")
        return {"status": "success", "message": "Gráfico eliminado correctamente."}
    finally:
        conn.close()

def sqlite3_connect_write():
    import sqlite3
    conn = sqlite3.connect(settings.absolute_db_path)
    conn.row_factory = sqlite3.Row
    return conn