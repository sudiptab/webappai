<!-- Sync Impact Report
Version change: 0.0.0 -> 1.0.0
Modified principles:
  - Initialized Principle: Fixed Tech Stack
  - Initialized Principle: Strict Separation of Concerns
  - Initialized Principle: Switchable LLM Integration
  - Initialized Principle: API & Security Standards
  - Initialized Principle: Styling Standards
Added sections: Application Architecture, Role-Based Access Control
Removed sections: None
Templates requiring updates: (✅ updated / ⚠ pending) 
  - .specify/templates/plan-template.md: ✅ updated
  - .specify/templates/spec-template.md: ✅ checked (no updates needed)
  - .specify/templates/tasks-template.md: ✅ checked (no updates needed)
-->

# ForecastIQ Constitution

## Core Principles

### I. Fixed Tech Stack
**MUST USE:** FastAPI (Python) for the backend and React + Vite + Tailwind CSS for the frontend.
*Rationale:* Ensures consistency and speed in development by avoiding unnecessary deviation.

### II. Strict Separation of Concerns
**MUST MAINTAIN:** Separate applications for backend (`api/`) and frontend (`webui/`).
*Rationale:* Ensures the backend can scale independently and remains decoupled from the presentation layer.

### III. Switchable LLM Integration
**MUST IMPLEMENT:** LLM integration via LangChain with a switchable provider (OpenAI GPT-4 or Google Gemini).
**MUST USE:** `LLM_PROVIDER` environment variable to control the active provider.
**MUST BE ASYNCHRONOUS:** LLM analysis calls must never block the API thread.
*Rationale:* Avoids vendor lock-in and prevents API latency spikes from long-running LLM inferences.

### IV. API & Security Standards
**MUST USE:** JWT-based authentication for all non-public routes.
**MUST PROTECT:** All API keys and secrets via environment variables only; never hardcode or expose to the frontend.
**MUST FOLLOW:** RESTful conventions (plural nouns, proper HTTP verbs).
**MUST RETURN:** A consistent JSON envelope for every endpoint: `{ "data": ..., "error": ..., "status": ... }`.
*Rationale:* Ensures a predictable, secure, and robust API contract for the frontend.

### V. Styling Standards
**MUST USE:** Tailwind utility classes only.
**MUST AVOID:** Custom CSS files unless absolutely necessary.
*Rationale:* Promotes consistency in the UI and keeps the styling logic co-located with components.

## Application Architecture

- **Backend:** FastAPI, fully RESTful, asynchronous where appropriate (especially LLM integrations).
- **Frontend:** React, Vite, Tailwind CSS. No complex custom CSS overrides.

## Role-Based Access Control (RBAC)

**MUST ENFORCE:** The following user roles:
- **Admin**: Full read/write access.
- **Analyst**: Standard read/write access.
- **Viewer**: Read-only access; cannot write data.

## Governance

- All PRs and additions must verify compliance with the core principles.
- Tech stack modifications and structural changes require amending this constitution.
- Amendments require a version bump and documented rationale.

**Version**: 1.0.0 | **Ratified**: 2026-05-13 | **Last Amended**: 2026-05-13
