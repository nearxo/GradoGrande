import requests
from config import DB_SERVER_SCHEMA_URL


class SchemaServerError(RuntimeError):
    """Error al consultar el esquema en DatabaseServer."""


def fetch_database_schema_from_server() -> dict:
    try:
        response = requests.get(DB_SERVER_SCHEMA_URL, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        raise SchemaServerError(f"Error conectando con DatabaseServer: {str(e)}") from e