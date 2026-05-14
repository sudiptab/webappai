from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.db import get_db, SessionLocal
from app.core.dependencies import require_analyst, get_current_user
from app.models.user import User
from app.models.forecast import ForecastRecord
from app.models.analysis import AnalysisReport, AnalysisStatus, RiskLevel
from app.schemas.analysis import AnalysisTriggerRequest, AnalysisApiResponse
from llm import call_llm

router = APIRouter()

def run_analysis_task(analysis_id: str, forecast_data: dict, additional_context: str):
    db = SessionLocal()
    try:
        report = db.query(AnalysisReport).filter(AnalysisReport.id == analysis_id).first()
        if not report:
            return

        result = call_llm(forecast_data, additional_context)

        report.explanation         = result["explanation"]
        report.risk_level          = RiskLevel(result["risk_level"])
        report.recommended_actions = result["recommended_actions"]
        report.confidence_score    = result["confidence_score"]
        report.provider_used       = "ollama"
        report.status              = AnalysisStatus.COMPLETED
        db.commit()
    except Exception as e:
        report = db.query(AnalysisReport).filter(AnalysisReport.id == analysis_id).first()
        if report:
            report.status      = AnalysisStatus.FAILED
            report.explanation = f"Analysis failed: {str(e)}"
            db.commit()
    finally:
        db.close()


@router.post("/", response_model=AnalysisApiResponse)
def trigger_analysis(
    request: AnalysisTriggerRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_analyst),
):
    forecast = db.query(ForecastRecord).filter(ForecastRecord.id == request.forecast_id).first()
    if not forecast:
        raise HTTPException(status_code=404, detail={"data": None, "error": "Forecast not found", "status": 404})

    report = db.query(AnalysisReport).filter(AnalysisReport.forecast_id == request.forecast_id).first()
    if report:
        if report.status == AnalysisStatus.PENDING:
            return {"data": report, "status": 200}
        report.status = AnalysisStatus.PENDING
        db.commit()
        db.refresh(report)
    else:
        report = AnalysisReport(forecast_id=request.forecast_id, status=AnalysisStatus.PENDING)
        db.add(report)
        db.commit()
        db.refresh(report)

    forecast_data = {
        "sku":              forecast.sku,
        "category":        forecast.category,
        "channel":         forecast.channel,
        "period":          forecast.period,
        "historical_units": forecast.historical_units,
        "forecasted_units": forecast.forecasted_units,
        "external_factors": forecast.external_factors,
    }

    background_tasks.add_task(run_analysis_task, report.id, forecast_data, request.additional_context)
    return {"data": report, "status": 200}


@router.get("/{forecast_id}", response_model=AnalysisApiResponse)
def get_analysis_status(
    forecast_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = db.query(AnalysisReport).filter(AnalysisReport.forecast_id == forecast_id).first()
    if not report:
        raise HTTPException(status_code=404, detail={"data": None, "error": "Analysis report not found", "status": 404})
    return {"data": report, "status": 200}
