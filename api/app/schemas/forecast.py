from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any, List

class ForecastRecordBase(BaseModel):
    sku: str
    category: str
    channel: str
    period: str
    forecasted_units: int
    historical_units: int
    external_factors: Optional[Dict[str, Any]] = {}

class ForecastRecordCreate(ForecastRecordBase):
    pass

class ForecastRecordUpdate(BaseModel):
    forecasted_units: Optional[int] = None
    historical_units: Optional[int] = None
    external_factors: Optional[Dict[str, Any]] = None

class ForecastRecordInDB(ForecastRecordBase):
    id: str
    created_by_id: str
    
    model_config = ConfigDict(from_attributes=True)

class ForecastListResponse(BaseModel):
    data: List[ForecastRecordInDB]
    error: Optional[str] = None
    status: int = 200

class ForecastResponse(BaseModel):
    data: Optional[ForecastRecordInDB] = None
    error: Optional[str] = None
    status: int = 200
