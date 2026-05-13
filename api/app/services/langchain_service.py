import json
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field
from app.core.config import settings
from typing import List

class AnalysisResult(BaseModel):
    explanation: str = Field(description="Natural language explanation of the demand forecast")
    risk_level: str = Field(description="Risk level of stockout or overstock. Must be LOW, MEDIUM, or HIGH")
    recommended_actions: List[str] = Field(description="List of recommended actions for the business")
    confidence_score: float = Field(description="Confidence score between 0.0 and 100.0")

def get_llm():
    if settings.LLM_PROVIDER.lower() == "openai":
        return ChatOpenAI(model="gpt-4o-mini", api_key=settings.OPENAI_API_KEY, temperature=0.2)
    elif settings.LLM_PROVIDER.lower() == "gemini":
        return ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=settings.GEMINI_API_KEY, temperature=0.2)
    else:
        raise ValueError(f"Unsupported LLM provider: {settings.LLM_PROVIDER}")

def generate_forecast_analysis(forecast_data: dict, additional_context: str = None) -> dict:
    llm = get_llm()
    structured_llm = llm.with_structured_output(AnalysisResult)
    
    prompt_str = """
    Analyze the following demand forecast data for a Consumer Packaged Goods (CPG) product.
    
    Data:
    SKU: {sku}
    Category: {category}
    Channel: {channel}
    Period: {period}
    Historical Units: {historical_units}
    Forecasted Units: {forecasted_units}
    External Factors: {external_factors}
    """
    
    if additional_context:
        prompt_str += "\nAdditional Context from Analyst: {additional_context}\n"
        
    prompt_str += "\nProvide a detailed explanation, assign a risk level (LOW, MEDIUM, HIGH), recommend actions, and provide a confidence score."
    
    prompt = PromptTemplate.from_template(prompt_str)
    
    kwargs = {
        "sku": forecast_data.get("sku"),
        "category": forecast_data.get("category"),
        "channel": forecast_data.get("channel"),
        "period": forecast_data.get("period"),
        "historical_units": forecast_data.get("historical_units"),
        "forecasted_units": forecast_data.get("forecasted_units"),
        "external_factors": json.dumps(forecast_data.get("external_factors", {})),
    }
    
    if additional_context:
        kwargs["additional_context"] = additional_context
        
    chain = prompt | structured_llm
    result = chain.invoke(kwargs)
    
    return {
        "explanation": result.explanation,
        "risk_level": result.risk_level,
        "recommended_actions": result.recommended_actions,
        "confidence_score": result.confidence_score,
        "provider_used": settings.LLM_PROVIDER
    }
