# Implementation Plan: Forecast Explainability

**Branch**: `001-forecast-explainability` | **Date**: 2026-05-13 | **Spec**: [specs/001-forecast-explainability/spec.md](spec.md)

**Input**: Feature specification from `/specs/001-forecast-explainability/spec.md`

## Summary

Build ForecastIQ, a web application that translates raw demand forecast data into natural language explanations using LLMs (LangChain). It features a Python FastAPI backend (`api/`) and a React/Vite/Tailwind frontend (`webui/`).

## Technical Context

**Language/Version**: Python 3.11+, Node.js (React 18)

**Primary Dependencies**: 
- **Backend**: FastAPI, SQLAlchemy, Alembic, python-jose, passlib, LangChain, Pydantic v2, python-dotenv, pandas
- **Frontend**: React Router v6, Axios, Recharts, React Hook Form

**Storage**: SQLite (development), PostgreSQL-ready (production) via SQLAlchemy

**Testing**: pytest (backend), vitest (frontend)

**Target Platform**: Web browsers (client), Linux/Docker (server)

**Project Type**: Web Application (Backend API + SPA Frontend)

**Performance Goals**: AI analysis < 30s, CSV import 10k records < 1min

**Constraints**: API thread must not be blocked by LLM calls (use BackgroundTasks)

**Scale/Scope**: RBAC (Admin, Analyst, Viewer), CSV bulk uploads

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Does the plan strictly use FastAPI for backend and React+Vite+Tailwind for frontend?
- [x] Is the separation of concerns maintained (`api/` and `webui/`)?
- [x] Is LangChain used for LLMs with switchable providers?
- [x] Are all API keys and secrets configured as environment variables only?
- [x] Are all LLM analysis calls asynchronous to avoid blocking?
- [x] Are all non-public routes protected via JWT?
- [x] Are all API endpoints strictly RESTful with plural nouns and standard HTTP verbs?
- [x] Do all API endpoints return the `{ "data", "error", "status" }` envelope?
- [x] Is Role-Based Access Control (Admin, Analyst, Viewer) correctly planned?

## Project Structure

### Documentation (this feature)

```text
specs/001-forecast-explainability/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
api/
├── app/
│   ├── routers/
│   ├── services/
│   ├── models/
│   ├── schemas/
│   └── core/
├── main.py
└── tests/

webui/
├── src/
│   ├── pages/
│   ├── components/
│   ├── hooks/
│   ├── context/
│   └── api/
└── tests/
```

**Structure Decision**: The project is split into completely decoupled `api/` and `webui/` applications.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
