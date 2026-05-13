# Data Model: Forecast Explainability

## Entities

### User
- `id`: UUID (Primary Key)
- `email`: String (Unique)
- `hashed_password`: String
- `role`: Enum (ADMIN, ANALYST, VIEWER)
- `created_at`: DateTime

### ForecastRecord
- `id`: UUID (Primary Key)
- `sku`: String (Index)
- `category`: String
- `channel`: String
- `period`: String (e.g., "2026-Q3" or "2026-05")
- `forecasted_units`: Integer
- `historical_units`: Integer
- `external_factors`: JSON (Stores key-value factors like promos, seasonality)
- `created_by_id`: UUID (Foreign Key -> User)
- `created_at`: DateTime

### AnalysisReport
- `id`: UUID (Primary Key)
- `forecast_id`: UUID (Foreign Key -> ForecastRecord)
- `status`: Enum (PENDING, COMPLETED, FAILED)
- `explanation`: Text (The LLM-generated narrative)
- `risk_level`: Enum (LOW, MEDIUM, HIGH)
- `recommended_actions`: JSON (Array of strings)
- `confidence_score`: Float (0-100)
- `provider_used`: String ("openai", "gemini")
- `created_at`: DateTime

## Relationships
- `User` (1) to `ForecastRecord` (N)
- `ForecastRecord` (1) to `AnalysisReport` (1 or N depending on re-generations)
