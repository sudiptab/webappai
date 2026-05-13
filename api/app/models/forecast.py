import uuid
from sqlalchemy import Column, String, Integer, DateTime, func, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.core.db import Base

class ForecastRecord(Base):
    __tablename__ = "forecast_records"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    sku = Column(String, index=True, nullable=False)
    category = Column(String, nullable=False)
    channel = Column(String, nullable=False)
    period = Column(String, nullable=False)
    forecasted_units = Column(Integer, nullable=False)
    historical_units = Column(Integer, nullable=False)
    external_factors = Column(JSON, default={})
    created_by_id = Column(String, ForeignKey("users.id"))
    created_at = Column(DateTime, default=func.now(), nullable=False)
    
    creator = relationship("User")
