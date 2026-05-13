from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from app.models.analysis import AnalysisStatus, RiskLevel

class AnalysisTriggerRequest(BaseModel):
    forecast_id: str
    additional_context: Optional[str] = None

class AnalysisReportResponse(BaseModel):
    id: str
    forecast_id: str
    status: AnalysisStatus
    explanation: Optional[str] = None
    risk_level: Optional[RiskLevel] = None
    recommended_actions: List[str] = []
    confidence_score: Optional[float] = None
    provider_used: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class AnalysisApiResponse(BaseModel):
    data: Optional[AnalysisReportResponse] = None
    error: Optional[str] = None
    status: int = 200
