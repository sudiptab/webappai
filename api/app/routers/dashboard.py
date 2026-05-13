from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.db import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.forecast import ForecastRecord
from app.models.analysis import AnalysisReport, RiskLevel
from app.schemas.dashboard import DashboardResponse

router = APIRouter()

@router.get("/kpis", response_model=DashboardResponse)
def get_dashboard_kpis(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_skus = db.query(func.count(func.distinct(ForecastRecord.sku))).scalar() or 0
    total_forecasted = db.query(func.sum(ForecastRecord.forecasted_units)).scalar() or 0
    high_risk = db.query(func.count(AnalysisReport.id)).filter(AnalysisReport.risk_level == RiskLevel.HIGH).scalar() or 0
    
    trends_query = db.query(
        ForecastRecord.period,
        func.sum(ForecastRecord.historical_units).label('hist'),
        func.sum(ForecastRecord.forecasted_units).label('fore')
    ).group_by(ForecastRecord.period).order_by(ForecastRecord.period).all()
    
    trends = []
    for row in trends_query:
        trends.append({
            "period": row.period,
            "historical_units": row.hist or 0,
            "forecasted_units": row.fore or 0
        })
        
    return {
        "data": {
            "kpis": {
                "total_skus": total_skus,
                "total_forecasted_units": total_forecasted,
                "high_risk_count": high_risk
            },
            "trends": trends
        },
        "status": 200
    }
