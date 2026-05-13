# API Contracts

All endpoints return a consistent JSON envelope: `{ "data": any, "error": string | null, "status": integer }`

## Auth Routes (`/api/auth`)
- `POST /api/auth/login`: Returns JWT token (data: `{ access_token, token_type }`)

## Forecast Routes (`/api/forecasts`)
- `GET /api/forecasts`: List paginated forecasts (filters: sku, channel, date)
- `POST /api/forecasts`: Create a single forecast
- `POST /api/forecasts/bulk`: Upload CSV for bulk creation (Analyst only)
- `PUT /api/forecasts/{id}`: Update a forecast (Analyst only)
- `DELETE /api/forecasts/{id}`: Delete a forecast (Analyst only)

## Analysis Routes (`/api/analyses`)
- `POST /api/analyses`: Trigger background LLM analysis for a forecast ID. Returns job status (PENDING).
- `GET /api/analyses/{id}`: Polled by frontend to get the analysis report or status.

## Dashboard Routes (`/api/dashboard`)
- `GET /api/dashboard/kpis`: Summary cards data (SKUs, demand, risks)

## Settings Routes (`/api/settings`)
- `GET /api/settings`: Get system settings (LLM provider)
- `PUT /api/settings`: Update settings (Admin only)
- `GET /api/users`: Manage users (Admin only)
