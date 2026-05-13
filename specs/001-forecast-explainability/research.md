# Phase 0: Outline & Research

## Decision: Backend Architecture
- **Decision**: FastAPI with SQLAlchemy, Alembic, and Pydantic v2.
- **Rationale**: User explicitly defined this fixed tech stack. FastAPI's native async capabilities and `BackgroundTasks` solve the requirement for non-blocking LLM jobs. Pydantic v2 offers highly performant JSON validation, crucial for CSV import processing.

## Decision: Frontend Architecture
- **Decision**: React 18, Vite, Tailwind CSS, Recharts, React Hook Form.
- **Rationale**: User explicitly defined this stack. Recharts is chosen for the demand trend lines and confidence gauges due to its React-native composability.

## Decision: Async LLM Job Polling
- **Decision**: Frontend will poll `GET /api/analyses/{id}` to check completion.
- **Rationale**: Spec clarification chose short-polling over WebSockets for simplicity and reduced operational overhead.

## Decision: PDF Export Generation
- **Decision**: Client-side PDF generation.
- **Rationale**: Spec clarification selected client-side generation to ensure the export perfectly matches the active filters and UI state without backend dependencies.
