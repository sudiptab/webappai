from pydantic import BaseModel
from typing import Optional, List


class KPIStats(BaseModel):
    total_skus: int
    total_forecasted_units: int
    total_historical_units: int
    high_risk_count: int
    analyzed_count: int


class TrendData(BaseModel):
    period: str
    historical_units: int
    forecasted_units: int
    variance: int
    variance_pct: float
    sku_count: int


class DashboardData(BaseModel):
    kpis: KPIStats
    trends: List[TrendData]


class DashboardResponse(BaseModel):
    data: Optional[DashboardData] = None
    error: Optional[str] = None
    status: int = 200
