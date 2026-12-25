# Completed engineering work

## Product goal

CareerPilot helps Class 12 students in India compare career and education pathways. Prioritize useful, explainable answers, student privacy and measurable engineering depth.

## Phase 0 — Baseline and tests

| Task | Delivered | Main files |
| --- | --- | --- |
| 0.1 | Local architecture, dependency and test audit | [Baseline](../engineering/v1-baseline.md) |
| 0.2A | Python 3.14.6 virtual environment, 89 locked runtime versions checked | [Environment setup](../engineering/environment-setup.md) |
| 0.2B | Disposable SQLite, isolated settings, test-only keys, network guards, automatic cleanup | `backend/config.py`, `backend/tests/isolation.py` |
| 0.3 | Pytest discovery, fixtures, development pins, statement and branch coverage | `backend/conftest.py`, `pytest.ini`, `.coveragerc`, `requirements-dev.txt` under backend |
| 0.4 | Mock Groq and Tavily clients, provider failures and evidence checks | `backend/tests/conftest.py`, `test_providers.py` |
| 0.5 | Synthetic two-account security regressions | `backend/tests/test_security_regression.py` |
| 0.6 | 30 synthetic student cases and evaluation rubric | [Dataset](../../evaluations/datasets/synthetic_profiles.json), [criteria](../../evaluations/evaluation_criteria.md) |
| 0.7 | Recorded 76 passes, 15 expected failures and 62.8% combined coverage | [Testing strategy](../engineering/testing-strategy.md) |

## Phase 1 — Changes in the local working tree

| Task | Behaviour and location |
| --- | --- |
| 1.1 | Report lists and individual JSON, raw and Markdown reads require authentication. SQL checks stored email and available profile ID. Removed client report-cache bypass. See `backend/main.py`, `backend/careerpilot_agent_library.py`, `frontend/src/services/api.js` and report pages. |
| 1.2 | Chat and conversation starters use owned assessments. A missing explicit session cannot silently fall back to another. Mentor history respects the selected session. |
| 1.3 | UUIDv4 assessment IDs and atomic SQLite ownership checks prevent conflicting writers from reassigning records. Existing identifiers remain readable. |
| 1.4 | Generic API errors with reference IDs, safer validation responses, sanitized application diagnostics, access-log filtering and frontend error handling. |
| 1.5 | [Evidence checks](../../backend/evidence.py) retain matching search links, discard generated fields and flag some stale or conflicting results. [Research UI](../../frontend/src/components/report/ResearchSources.jsx) labels examples and unverified links. No authoritative corpus yet. |
| 1.6A | Signup requires varied 15–128 character passwords. Passlib bcrypt-SHA256 upgrades compatible bcrypt hashes on login. Header-only JWT validation, minimum 32-byte signing key and process-local login/signup throttles. |
| 1.6B | Server-side SQLite session IDs, individual logout, 1-hour idle and 24-hour absolute expiry. JWT omits name and email. Tab-scoped storage, private data cleanup and stale-response checks. See `backend/main.py`, `frontend/src/services/api.js`, `frontend/src/hooks/useSessionGuard.js` and `frontend/tests/session.test.js`. |
| 1.6C.1 | GET and POST /auth/profile save board, stream and marks by authenticated user ID in academic_profiles. Identity is read-only. In-app notification choices are saved separately. Assessment inputs remain separate. |
| 1.6C.2 | GET /auth/export and JSON download use signed-in ownership, selected profile/report/message fields and no-store responses. |
| 1.6C.3 | POST /auth/delete requires current password and DELETE. Transaction removes account, sessions, academic profile, owned reports, linked traces and mentor history. Browser clears private data in this tab. Active database only. |
| Further work | POST /auth/password changes the password and revokes sessions. Recovery and verification use optional SMTP with single-use links. Privacy controls share preferences. Contact supports copying a draft only. Offline retry checks backend health. |

All 15 original expected failures passed by Task 1.5. See [latest measured results](03-verification.md). Earlier reports are historical snapshots.

## Historical V1 architecture

React/Vite/Tailwind → FastAPI → SQLite. The assessment runs a synchronous LangGraph workflow with planner, aptitude, pathway research and guidance nodes. Groq provides generation and Tavily supplies search. The mentor is a separate conversational path. TinyMCPServer is an in-process registry. Persistent reports and messages do not provide resumable graph checkpoints.


## V2 release branch

The active application uses versioned assessment, scenario, progress and in-app preference endpoints. It includes a transparent 27-direction ranking, a bounded LangGraph workflow, official MCP tool discovery and 27 reviewed references, private exploration, account-scoped history, individual report deletion, optional mentor memory, JSON export, account links and a synthetic demo. Browser journeys and Linux container checks are documented in [release validation](../engineering/v2-validation.md). Earlier entries record the historical work at each stage.
