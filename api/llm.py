"""
Central LLM module for ForecastIQ.

All LLM configuration lives here. To switch from local Ollama to an API-based
model, update MODEL_NAME, BASE_URL, and API_KEY below — no other file changes needed.
"""
import json
import re
import urllib.request

# ── LLM Configuration ────────────────────────────────────────────────────────
MODEL_NAME = "llama3.1:8b"   # Ollama model name
BASE_URL   = "http://localhost:11434"  # Ollama base URL (or API endpoint)
API_KEY    = None              # Set to a string if using an API-based provider

# ── Prompt Template ──────────────────────────────────────────────────────────
_SYSTEM_PROMPT = """\
You are a demand forecasting analyst for Consumer Packaged Goods (CPG).
Respond ONLY with valid JSON. Do not add any explanation outside the JSON block.
Output format:
{
  "explanation": "<natural language explanation>",
  "risk_level": "<LOW|MEDIUM|HIGH>",
  "recommended_actions": ["<action1>", "<action2>"],
  "confidence_score": <float 0.0-100.0>
}
"""

def _build_prompt(forecast_data: dict, additional_context: str | None) -> str:
    ext = json.dumps(forecast_data.get("external_factors") or {})
    parts = [
        f"SKU: {forecast_data.get('sku')}",
        f"Category: {forecast_data.get('category')}",
        f"Channel: {forecast_data.get('channel')}",
        f"Period: {forecast_data.get('period')}",
        f"Historical Units: {forecast_data.get('historical_units')}",
        f"Forecasted Units: {forecast_data.get('forecasted_units')}",
        f"External Factors: {ext}",
    ]
    if additional_context:
        parts.append(f"Analyst Note: {additional_context}")
    parts.append(
        "\nProvide a detailed explanation, assign a risk level (LOW, MEDIUM, HIGH), "
        "recommend concrete actions, and provide a confidence score."
    )
    return "\n".join(parts)


def call_llm(forecast_data: dict, additional_context: str | None = None) -> dict:
    """
    Call the configured LLM and return a structured analysis dict with keys:
      explanation, risk_level, recommended_actions, confidence_score
    """
    prompt = _build_prompt(forecast_data, additional_context)
    payload = {
        "model": MODEL_NAME,
        "messages": [
            {"role": "system", "content": _SYSTEM_PROMPT},
            {"role": "user",   "content": prompt},
        ],
        "stream": False,
        "options": {"temperature": 0.2},
    }

    headers = {"Content-Type": "application/json"}
    if API_KEY:
        headers["Authorization"] = f"Bearer {API_KEY}"

    url = f"{BASE_URL.rstrip('/')}/v1/chat/completions"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        body = json.loads(resp.read().decode())

    raw = body["choices"][0]["message"]["content"]

    # Strip optional ```json ... ``` fences
    raw = re.sub(r"^```(?:json)?\s*", "", raw.strip())
    raw = re.sub(r"\s*```$", "", raw)

    result = json.loads(raw)

    return {
        "explanation":          result.get("explanation", ""),
        "risk_level":           result.get("risk_level", "MEDIUM").upper(),
        "recommended_actions":  result.get("recommended_actions", []),
        "confidence_score":     float(result.get("confidence_score", 50.0)),
    }
