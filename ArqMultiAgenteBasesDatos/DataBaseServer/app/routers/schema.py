from fastapi import APIRouter
from app.database import inspect_database_schema

router = APIRouter(prefix="/api/schema", tags=["Schema"])

@router.get("/visualizer")
def get_schema_for_react():
    """
    Toma la estructura cruda de inspect_database_schema() y la transforma 
    al formato SchemaTable[] / SchemaRelations que consume tu frontend y el MCP.
    """
    raw_schema = inspect_database_schema()
    
    schema_tables = []
    schema_relations = []
    
    COLUMNS_PER_ROW = 4
    X_SPACING = 320
    Y_SPACING = 400
    X_OFFSET = 40
    Y_OFFSET = 50

    for index, (table_name, table_data) in enumerate(raw_schema.items()):
        # Calcular posición en grid para React
        col = index % COLUMNS_PER_ROW
        row = index // COLUMNS_PER_ROW
        x = X_OFFSET + col * X_SPACING
        y = Y_OFFSET + row * Y_SPACING

        fields = []
        for col_info in table_data["columns"]:
            field = {
                "name": col_info["name"],
                "type": col_info["type"].lower()
            }
            if col_info["pk"]:
                field["key"] = "PK"
            fields.append(field)

        # Procesar relaciones de foreign keys
        for fk in table_data["foreign_keys"]:
            target_table = fk["table"]
            from_col = fk["from"]
            
            # Marcar como FK en el campo correspondiente si no es PK
            for field in fields:
                if field["name"] == from_col and "key" not in field:
                    field["key"] = "FK"

            schema_relations.append({
                "from": table_name,
                "to": target_table,
                "from_column": from_col,
                "to_column": fk["to"]
            })

        label = table_name.replace("_", " ").title()
        schema_tables.append({
            "name": table_name,
            "label": label,
            "description": f"Tabla de {label.lower()}",
            "x": x,
            "y": y,
            "fields": fields
        })

    return {
        "schemaTables": schema_tables,
        "schemaRelations": schema_relations
    }