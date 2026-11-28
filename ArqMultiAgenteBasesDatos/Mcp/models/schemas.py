from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    prompt: str = Field(
        ...,
        min_length=1,
        description="Pregunta en lenguaje natural que se enviará a Ollama."
    )


class ServerStatusResponse(BaseModel):
    status: Literal["online"]
    server: str
    model: str


class HealthResponse(BaseModel):
    status: Literal["online"]
    ollama: Literal["connected"]
    model: str


class ChatResponse(BaseModel):
    response: str
    status: Literal["success"]


class SchemaField(BaseModel):
    name: str
    type: str
    key: Optional[Literal["PK", "FK"]] = None


class SchemaTable(BaseModel):
    name: str
    label: str
    description: str
    x: int
    y: int
    fields: List[SchemaField]


class SchemaRelation(BaseModel):
    from_table: str = Field(..., alias="from")
    to_table: str = Field(..., alias="to")
    from_column: str
    to_column: str

    model_config = {"populate_by_name": True}


class DatabaseSchema(BaseModel):
    schemaTables: List[SchemaTable]
    schemaRelations: List[SchemaRelation]


class SchemaChatResponse(ChatResponse):
    schema_used: DatabaseSchema