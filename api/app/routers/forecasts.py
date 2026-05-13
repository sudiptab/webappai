from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import pandas as pd
import io
from app.core.db import get_db
from app.core.dependencies import require_analyst, get_current_user
from app.models.user import User
from app.models.forecast import ForecastRecord
from app.schemas.forecast import ForecastRecordCreate, ForecastRecordUpdate, ForecastListResponse, ForecastResponse

router = APIRouter()

@router.get("/", response_model=ForecastListResponse)
def list_forecasts(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    records = db.query(ForecastRecord).all()
    return {"data": records, "status": 200}

@router.post("/", response_model=ForecastResponse)
def create_forecast(forecast: ForecastRecordCreate, db: Session = Depends(get_db), current_user: User = Depends(require_analyst)):
    db_record = ForecastRecord(**forecast.model_dump(), created_by_id=current_user.id)
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return {"data": db_record, "status": 200}

@router.get("/{forecast_id}", response_model=ForecastResponse)
def get_forecast(forecast_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    record = db.query(ForecastRecord).filter(ForecastRecord.id == forecast_id).first()
    if not record:
        raise HTTPException(status_code=404, detail={"data": None, "error": "Forecast not found", "status": 404})
    return {"data": record, "status": 200}

@router.put("/{forecast_id}", response_model=ForecastResponse)
def update_forecast(forecast_id: str, forecast: ForecastRecordUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_analyst)):
    record = db.query(ForecastRecord).filter(ForecastRecord.id == forecast_id).first()
    if not record:
        raise HTTPException(status_code=404, detail={"data": None, "error": "Forecast not found", "status": 404})
    
    update_data = forecast.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(record, key, value)
        
    db.commit()
    db.refresh(record)
    return {"data": record, "status": 200}

@router.delete("/{forecast_id}", response_model=ForecastResponse)
def delete_forecast(forecast_id: str, db: Session = Depends(get_db), current_user: User = Depends(require_analyst)):
    record = db.query(ForecastRecord).filter(ForecastRecord.id == forecast_id).first()
    if not record:
        raise HTTPException(status_code=404, detail={"data": None, "error": "Forecast not found", "status": 404})
    
    db.delete(record)
    db.commit()
    return {"data": None, "status": 200}

@router.post("/bulk", response_model=ForecastListResponse)
def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(require_analyst)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail={"data": None, "error": "Only CSV files allowed", "status": 400})
    
    try:
        contents = file.file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        required_cols = ['sku', 'category', 'channel', 'period', 'forecasted_units', 'historical_units']
        if not all(col in df.columns for col in required_cols):
            raise ValueError(f"Missing required columns. Expected: {required_cols}")
            
        records = []
        for _, row in df.iterrows():
            record = ForecastRecord(
                sku=str(row['sku']),
                category=str(row['category']),
                channel=str(row['channel']),
                period=str(row['period']),
                forecasted_units=int(row['forecasted_units']),
                historical_units=int(row['historical_units']),
                created_by_id=current_user.id
            )
            records.append(record)
            
        db.add_all(records)
        db.commit()
        return {"data": records, "status": 200}
    except Exception as e:
        raise HTTPException(status_code=400, detail={"data": None, "error": str(e), "status": 400})
