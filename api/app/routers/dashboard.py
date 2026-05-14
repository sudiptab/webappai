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
    total_skus       = db.query(func.count(func.distinct(ForecastRecord.sku))).scalar() or 0
    total_forecasted = db.query(func.sum(ForecastRecord.forecasted_units)).scalar() or 0
    total_historical = db.query(func.sum(ForecastRecord.historical_units)).scalar() or 0
    high_risk        = db.query(func.count(AnalysisReport.id)).filter(AnalysisReport.risk_level == RiskLevel.HIGH).scalar() or 0
    analyzed_count   = db.query(func.count(AnalysisReport.id)).scalar() or 0

    trends_query = db.query(
        ForecastRecord.period,
        func.sum(ForecastRecord.historical_units).label("hist"),
        func.sum(ForecastRecord.forecasted_units).label("fore"),
        func.count(func.distinct(ForecastRecord.sku)).label("sku_count"),
    ).group_by(ForecastRecord.period).order_by(ForecastRecord.period).all()

    trends = []
    for row in trends_query:
        hist = row.hist or 0
        fore = row.fore or 0
        variance    = fore - hist
        variance_pct = round((variance / hist * 100), 1) if hist else 0.0
        trends.append({
            "period":          row.period,
            "historical_units": hist,
            "forecasted_units": fore,
            "variance":        variance,
            "variance_pct":    variance_pct,
            "sku_count":       row.sku_count or 0,
        })

    return {
        "data": {
            "kpis": {
                "total_skus":             total_skus,
                "total_forecasted_units": total_forecasted,
                "total_historical_units": total_historical,
                "high_risk_count":        high_risk,
                "analyzed_count":         analyzed_count,
            },
            "trends": trends,
        },
        "status": 200,
    }
