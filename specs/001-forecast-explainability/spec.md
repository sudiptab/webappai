# Feature Specification: Forecast Explainability

**Feature Branch**: `001-forecast-explainability`

**Created**: 2026-05-13

**Status**: Draft

**Input**: User description: "Build ForecastIQ — a demand forecast explainability web application for Consumer Packaged Goods (CPG) companies."

## Clarifications

### Session 2026-05-13

- Q: Can Analysts edit or delete existing forecast records, and can they manage distribution channels? → A: Option A (Analysts can Create/Read/Update/Delete forecast records; only Admins can manage distribution channels).
- Q: Should the PDF be generated server-side or client-side (in the browser)? → A: Option A (Client-side: The browser generates the PDF directly from the rendered components).
- Q: How should the completion of an asynchronous LLM job be communicated to the frontend? → A: Option A (Polling: The frontend periodically queries the backend until the status is complete).
- Q: What specific columns are expected in the CSV upload, and how should validation errors be surfaced? → A: Option A (Match manual entry fields; surface errors per-row in a UI summary; allow partial import of valid rows).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dashboard & AI Analysis Report (Priority: P1)

A business stakeholder (Viewer or Analyst) logs into the dashboard to review the demand forecast. They see key metrics (SKUs tracked, forecasted demand, stockout/overstock risks) and a trend chart. They click through a high-risk forecast to read its AI analysis report, which provides a natural language explanation, risk assessment, and recommended actions.

**Why this priority**: It is the core value proposition of ForecastIQ—making forecasts accessible and actionable.

**Independent Test**: Can be tested by logging in as a Viewer, navigating to the dashboard, checking KPI metrics, and selecting a forecast to view the AI-generated report.

**Acceptance Scenarios**:

1. **Given** a user is logged in as Viewer, **When** they navigate to the dashboard, **Then** they should see summary KPIs and a demand trend line chart.
2. **Given** a user is on the dashboard, **When** they click on a specific forecast's risk alert, **Then** they are taken to the AI Analysis Report containing a natural language explanation and recommended inventory actions.

---

### User Story 2 - Forecast Data Entry (Priority: P2)

An Analyst logs in and uses the data entry form or bulk CSV upload to input raw demand forecast data (SKU, category, channel, period, units, and external factors).

**Why this priority**: Without data, there can be no analysis. It's the essential input mechanism.

**Independent Test**: Can be tested by logging in as an Analyst and successfully submitting the forecast data entry form.

**Acceptance Scenarios**:

1. **Given** a user is logged in as an Analyst, **When** they submit a valid manual entry form, **Then** the forecast data is saved successfully.
2. **Given** a user is logged in as an Analyst, **When** they upload a valid CSV file, **Then** the records are bulk imported.
3. **Given** a user is logged in as a Viewer, **When** they attempt to upload a CSV file, **Then** they are denied access.

---

### User Story 3 - Settings and System Management (Priority: P3)

An Admin accesses the settings to toggle the LLM provider (OpenAI/Gemini), manage user roles (Admin, Analyst, Viewer), and edit prompt templates.

**Why this priority**: Required for system configuration and RBAC management, but secondary to core business value.

**Independent Test**: Tested by logging in as Admin, changing the LLM provider, and observing that subsequent analysis calls use the new provider.

**Acceptance Scenarios**:

1. **Given** a user is logged in as Admin, **When** they toggle the LLM provider and save, **Then** the system updates its default provider for future AI analysis calls.
2. **Given** a user is logged in as Viewer, **When** they attempt to access settings, **Then** they are denied access.

## Edge Cases

- What happens when the active LLM provider is down or times out?
- What happens when a user uploads a malformed CSV with missing required fields?
- What happens when a user requests an AI analysis for a SKU with insufficient historical data?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a secure token-based authentication mechanism.
- **FR-002**: System MUST enforce role-based access control (Admin, Analyst, Viewer). Viewers have read-only access. Analysts can Create/Read/Update/Delete forecast records but cannot manage system settings. Admins have full access, including managing distribution channels and settings.
- **FR-003**: System MUST display a dashboard with KPI summary cards and a historical vs. forecast demand trend line chart.
- **FR-004**: System MUST allow Analysts to input forecast data manually or via CSV bulk upload (matching manual entry fields). Validation errors MUST be surfaced per-row in a UI summary, allowing partial import of valid rows.
- **FR-005**: System MUST generate asynchronous AI analysis reports, providing natural language explanations, risk assessments, and recommendations. The frontend MUST use polling to check the completion status of the asynchronous job.
- **FR-006**: System MUST allow Admins to toggle the active LLM provider between available options.
- **FR-007**: System MUST allow Analysts to trigger regeneration of AI reports with additional context.
- **FR-008**: System MUST support exporting the AI analysis report to PDF using client-side generation directly in the browser.

### Key Entities *(include if feature involves data)*

- **User**: Represents system users (attributes: ID, email, role).
- **ForecastRecord**: Represents a forecast entry (attributes: SKU, category, channel, period, forecasted_units, historical_units, external_factors).
- **AnalysisReport**: Represents the AI-generated report for a forecast (attributes: forecast_id, explanation, risk_level, recommended_actions, confidence_score, provider_used).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: AI analysis generation takes less than 30 seconds on average.
- **SC-002**: CSV bulk upload validates and processes up to 10,000 records in under 1 minute.
- **SC-003**: 100% of unauthorized data entry or settings changes are successfully blocked by role-based access control.

## Assumptions

- Admin will manually create users; self-registration is out of scope.
- External factors in forecasts are simple text or predefined key-value pairs.
- API keys for LLMs are managed securely via backend environment variables and are not exposed or edited via the UI.
