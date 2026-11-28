import sqlite3
from typing import Any, Dict, List
from app.config import settings

def get_db_connection() -> sqlite3.Connection:
    db_path = settings.absolute_db_path
    if not db_path.exists():
        raise FileNotFoundError(f"La base de datos no existe en la ruta: {db_path}")
    
    # Conexión en modo URI de solo lectura estricta
    conn = sqlite3.connect(f"file:{db_path.resolve()}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA query_only = ON;")
    return conn

def inspect_database_schema() -> Dict[str, Any]:
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';")
        tables = [row["name"] for row in cursor.fetchall()]
        
        schema_info = {}
        for table in tables:
            cursor.execute(f"PRAGMA table_info('{table}');")
            columns = []
            for col in cursor.fetchall():
                columns.append({
                    "name": col["name"],
                    "type": col["type"],
                    "notnull": bool(col["notnull"]),
                    "pk": bool(col["pk"])
                })
            
            cursor.execute(f"PRAGMA foreign_key_list('{table}');")
            fk_list = [{"from": fk["from"], "table": fk["table"], "to": fk["to"]} for fk in cursor.fetchall()]
            
            schema_info[table] = {
                "columns": columns,
                "foreign_keys": fk_list
            }
        return schema_info
    finally:
        conn.close()

def init_saved_charts_db():
    # Base de datos independiente para configuraciones guardadas (escritura permitida)
    db_path = settings.absolute_db_path
    conn = sqlite3.connect(db_path)
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS saved_charts (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                config TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
        """)
        conn.commit()
    finally:
        conn.close()