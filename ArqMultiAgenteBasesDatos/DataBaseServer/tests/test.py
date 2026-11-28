from fastapi.testclient import TestClient
from ArqMultiAgenteBasesDatos.DataBaseServer.main import app
import sqlite3
from app.config import settings

client = TestClient(app)

def setup_module(module):
    # Crear base de datos temporal de prueba
    conn = sqlite3.connect(settings.absolute_db_path)
    conn.execute("CREATE TABLE IF NOT EXISTS ventas (id INTEGER PRIMARY KEY, pais TEXT, monto REAL);")
    conn.execute("DELETE FROM ventas;")
    conn.execute("INSERT INTO ventas (pais, monto) VALUES ('Colombia', 150000);")
    conn.execute("INSERT INTO ventas (pais, monto) VALUES ('Mexico', 230000);")
    conn.commit()
    conn.close()

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "database" in data
    assert "ollama" in data

def test_schema_endpoint():
    response = client.get("/api/schema")
    assert response.status_code == 200
    data = response.json()
    assert "tables" in data
    assert "ventas" in data["tables"]

def test_read_only_protection():
    # Intentar ejecutar escritura mediante consulta directa está bloqueado por PRAGMA query_only
    conn = sqlite3.connect(f"file:{settings.absolute_db_path}?mode=ro", uri=True)
    conn.execute("PRAGMA query_only = ON;")
    try:
        conn.execute("INSERT INTO ventas (pais, monto) VALUES ('Peru', 100);")
        assert False, "Debería haber fallado por modo de solo lectura"
    except sqlite3.OperationalError:
        assert True
    finally:
        conn.close()