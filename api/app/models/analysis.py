import uuid
import enum
from sqlalchemy import Column, String, Float, DateTime, func, JSON, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from app.core.db import Base

class AnalysisStatus(str, enum.Enum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class AnalysisReport(Base):
    __tablename__ = "analysis_reports"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    forecast_id = Column(String, ForeignKey("forecast_records.id"), nullable=False)
    status = Column(Enum(AnalysisStatus), default=AnalysisStatus.PENDING, nullable=False)
    explanation = Column(Text, nullable=True)
    risk_level = Column(Enum(RiskLevel), nullable=True)
    recommended_actions = Column(JSON, default=[])
    confidence_score = Column(Float, nullable=True)
    provider_used = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    
    forecast = relationship("ForecastRecord")
