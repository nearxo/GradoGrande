from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

class QueryRequest(BaseModel):
    question: str = Field(..., min_length=3, description="Pregunta en lenguaje natural sobre las ventas.")

class AnalyticalIntent(BaseModel):
    metric: str
    aggregation: Literal["SUM", "AVG", "COUNT", "MAX", "MIN"]
    dimensions: List[str]
    filters: Optional[Dict[str, Any]] = None
    period: Optional[str] = None
    chart_type: Literal["line", "bar", "area", "pie"]
    order_by: Optional[str] = None
    limit: Optional[int] = Field(default=100, le=500)

class SeriesConfig(BaseModel):
    key: str
    label: str

class ChartResponse(BaseModel):
    title: str
    chart_type: Literal["line", "bar", "area", "pie"]
    x_key: str
    y_keys: List[str]
    series: List[SeriesConfig]
    data: List[Dict[str, Any]]
    x_label: str
    y_label: str
    currency: str = "COP"
    summary: str

class SavedChartCreate(BaseModel):
    id: str
    name: str
    config: Dict[str, Any]

class SavedChartUpdate(BaseModel):
    name: Optional[str] = None
    config: Optional[Dict[str, Any]] = None

class SavedChartResponse(BaseModel):
    id: str
    name: str
    config: Dict[str, Any]
    created_at: str
    updated_at: str