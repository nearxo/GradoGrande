from typing import Any, Dict, List, Tuple
from app.models import AnalyticalIntent

def build_safe_sql_query(intent: AnalyticalIntent, schema: dict) -> Tuple[str, List[Any]]:
    # 1. Identificar tabla principal y verificar columnas
    all_tables = list(schema.keys())
    if not all_tables:
        raise ValueError("La base de datos no contiene tablas válidas.")
    
    # Buscar qué tabla contiene la métrica y dimensiones requeridas
    target_table = None
    available_columns = set()
    
    for table, info in schema.items():
        cols = {c["name"] for c in info["columns"]}
        if intent.metric in cols or any(dim in cols for dim in intent.dimensions):
            target_table = table
            available_columns = cols
            break
            
    if not target_table:
        # Fallback a la primera tabla si no hay coincidencia estricta pero segura
        target_table = all_tables[0]
        available_columns = {c["name"] for c in schema[target_table]["columns"]}

    # Validar métrica y dimensiones contra el esquema real
    if intent.metric not in available_columns:
        # Buscar métrica alternativa o usar COUNT(*)
        intent.metric = "*"
    
    validated_dimensions = [dim for dim in intent.dimensions if dim in available_columns]
    if not validated_dimensions and target_table in schema:
        # Usar la primera columna disponible como dimensión por defecto si ninguna coincide
        validated_dimensions = [schema[target_table]["columns"][0]["name"]]

    # Construir SQL seguro parametrizado
    dim_str = ", ".join([f'"{d}"' for d in validated_dimensions])
    agg_func = intent.aggregation.upper()
    if agg_func not in ["SUM", "AVG", "COUNT", "MAX", "MIN"]:
        agg_func = "SUM"
    
    metric_expr = f"{agg_func}(\"{intent.metric}\")" if intent.metric != "*" else "COUNT(*)"
    
    query = f"SELECT {dim_str}, {metric_expr} AS metric_value FROM \"{target_table}\""
    
    params = []
    if intent.filters:
        where_clauses = []
        for col, val in intent.filters.items():
            if col in available_columns:
                where_clauses.append(f'"{col}" = ?')
                params.append(val)
        if where_clauses:
            query += " WHERE " + " AND ".join(where_clauses)
            
    if validated_dimensions:
        query += f" GROUP BY {dim_str}"
        
    if intent.order_by and intent.order_by in available_columns:
        query += f" ORDER BY \"{intent.order_by}\" DESC"
    else:
        query += " ORDER BY metric_value DESC"
        
    limit = intent.limit if intent.limit else 50
    query += f" LIMIT {int(limit)};"
    
    return query, params