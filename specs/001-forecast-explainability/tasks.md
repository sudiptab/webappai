---
description: "Task list template for feature implementation"
---

# Tasks: Forecast Explainability

**Input**: Design documents from `/specs/001-forecast-explainability/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend (FastAPI)**: `api/app/`, `api/tests/`
- **Frontend (React)**: `webui/src/`, `webui/tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Initialize FastAPI backend structure in api/
- [ ] T002 Initialize React/Vite/Tailwind frontend in webui/
- [ ] T003 Setup SQLAlchemy and Alembic configuration in api/alembic.ini and api/app/core/db.py
- [ ] T004 Setup environment configuration (Pydantic settings) in api/app/core/config.py

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create User, ForecastRecord, and AnalysisReport models in api/app/models/
- [ ] T006 Create Alembic migration for all models and apply to DB
- [ ] T007 Implement JWT authentication service in api/app/core/security.py
- [ ] T008 Implement login endpoint and protected route dependencies in api/app/routers/auth.py
- [ ] T009 Implement frontend auth context and API interceptor in webui/src/context/AuthContext.tsx and webui/src/api/axios.ts
- [ ] T010 Implement frontend login screen and route guards in webui/src/pages/Login.tsx and webui/src/App.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Dashboard & AI Analysis Report (Priority: P1) 🎯 MVP

**Goal**: Enable business stakeholders to view key metrics, trends, and click through to an AI-generated explanation of the forecast.

**Independent Test**: Login as Viewer, navigate to dashboard, verify KPIs, and trigger/poll an analysis report.

### Implementation for User Story 1

- [ ] T011 [P] [US1] Implement LangChain service (OpenAI/Gemini abstraction) in api/app/services/langchain_service.py
- [ ] T012 [US1] Implement Analysis API (trigger async background task) in api/app/routers/analysis.py
- [ ] T012a [US1] Implement Analysis regeneration API (accepting additional context) in api/app/routers/analysis.py
- [ ] T013 [US1] Implement Analysis polling endpoint (GET /analyses/{id}) in api/app/routers/analysis.py
- [ ] T014 [P] [US1] Implement Dashboard API (summary KPIs, trend data) in api/app/routers/dashboard.py
- [ ] T015 [P] [US1] Build frontend Dashboard page layout and KPI cards in webui/src/pages/Dashboard.tsx
- [ ] T016 [US1] Implement frontend trend line chart using Recharts in webui/src/components/TrendChart.tsx
- [ ] T017 [US1] Implement frontend analysis report view (NL summary, risk, actions) in webui/src/pages/AnalysisReport.tsx
- [ ] T017a [US1] Build frontend context input form to trigger report regeneration in webui/src/pages/AnalysisReport.tsx
- [ ] T018 [US1] Implement client-side PDF export functionality in webui/src/pages/AnalysisReport.tsx
- [ ] T019 [US1] Integrate frontend polling for async analysis completion in webui/src/hooks/useAnalysisPoll.ts

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Forecast Data Entry (Priority: P2)

**Goal**: Allow Analysts to input raw demand forecast data manually or via bulk CSV upload.

**Independent Test**: Login as Analyst and successfully upload a valid CSV file, verifying row-level validation errors.

### Implementation for User Story 2

- [ ] T020 [P] [US2] Implement Forecast CRUD API schemas in api/app/schemas/forecast.py
- [ ] T021 [US2] Implement Forecast CRUD endpoints (create, list, get, update, delete) in api/app/routers/forecasts.py
- [ ] T022 [US2] Implement CSV upload validation and processing logic using pandas in api/app/routers/forecasts.py
- [ ] T023 [P] [US2] Build frontend Forecast History page with paginated table and filters in webui/src/pages/ForecastHistory.tsx
- [ ] T024 [US2] Build frontend Forecast Entry manual form using React Hook Form in webui/src/pages/ForecastEntry.tsx
- [ ] T025 [US2] Implement frontend CSV bulk upload component and error surface in webui/src/components/CsvUpload.tsx

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Settings and System Management (Priority: P3)

**Goal**: Provide Admins with system configuration options including LLM provider toggles and user role management.

**Independent Test**: Login as Admin, toggle the LLM provider, and verify that unauthorized Viewers cannot access the settings page.

### Implementation for User Story 3

- [ ] T026 [P] [US3] Implement Settings API schemas in api/app/schemas/settings.py
- [ ] T027 [US3] Implement Settings API (LLM config, user management) in api/app/routers/settings.py
- [ ] T028 [US3] Build frontend Settings page (Admin only UI) in webui/src/pages/Settings.tsx
- [ ] T029 [US3] Integrate frontend RBAC checks for Admin-only routes/actions in webui/src/components/AdminRoute.tsx

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T030 [P] Add backend integration tests for core flows in api/tests/
- [ ] T031 [P] Standardize error handling and user-facing messages across frontend components
- [ ] T032 [P] Implement performance load test for 10,000 record CSV ingestion in api/tests/performance/test_csv_upload.py

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### Parallel Opportunities

- **Backend vs Frontend**: T011-T014 (Backend US1) can run in parallel with T015-T019 (Frontend US1) via API contract mocking.
- **Story Independence**: US2 tasks (T020-T025) and US3 tasks (T026-T029) can be worked on concurrently with US1.

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 & 2 (Setup & Foundational)
2. Complete Phase 3 (US1: Dashboard & Analysis)
3. **STOP and VALIDATE**: Test Dashboard and AI reports with seeded mock data.
4. Proceed to Data Entry (US2) to allow real user generation.
