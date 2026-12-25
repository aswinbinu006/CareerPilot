# CareerPilot V1 engineering baseline

## Phase 0 closeout · Task 0.7

18 December 2026 · Windows · Python 3.14.6 · working tree based on `ffb8428`
including uncommitted Phase 0 changes. **Keep real student access on hold.**

The offline rerun took 7.99 seconds. All 91 checks ran, with 76 passes,
15 strict expected failures, 14 warnings and no unexpected failures.
Expected failures are unresolved requirements. Several exercise the same defect.

| Suite | Passed | Known failures |
| --- | ---: | ---: |
| Isolation | 9 | 0 |
| Authentication | 7 | 0 |
| Agent pipeline | 14 | 0 |
| Provider simulations | 7 | 4 |
| Security regressions | 8 | 11 |
| Synthetic dataset validation | 31 | 0 |
| Total | 76 | 15 |

Backend coverage reached 918/1,378 statements (66.6%), 178/366 branches
(48.6%) and 62.8% combined, up from 53.1% in Task 0.3. Combined module
coverage was 57% for the agent library, 79% for main and 83% for config.
Coverage includes paths exercised by failing checks.

## Phase 1 priorities and acceptance criteria

| Order | Known failing checks | Exit condition |
| --- | ---: | --- |
| 1.1 Report access | 7 critical | Authenticate all three report routes or query variants. Scope lists, JSON and Markdown to the authenticated owner. Preserve owner access. |
| 1.2 Mentor context | 2 critical | Reject foreign sessions before loading chat context or generating starters. Preserve history isolation. |
| 1.3 Assessment identity | 1 critical | Generate unique IDs for same-second submissions. Verify concurrent saves cannot overwrite ownership. |
| 1.4 Error privacy | 1 high | Remove internal exception text from responses and redact diagnostics. |
| 1.5 Evidence handling | 4 high | Label empty search honestly. Omit or qualify expired, conflicting and fabricated results throughout the report. |

For each fix, remove only its strict expected-failure marker, run the
affected checks and rerun the full offline suite. Add coverage for remaining
audit risks including query tokens, browser caches, incomplete reports,
provider data minimization and misleading account controls. Verify privacy
claims against working features before opening registrations.

## Scope and reproduction

See [environment setup](environment-setup.md) for the locked environment
and unresolved Tavily package overlap. See [testing strategy](testing-strategy.md)
for the serial offline runner, disposable databases and provider doubles.
From backend with the virtual environment active, reproduce with
`python -B -m pytest -q -rx --cov-report=json:coverage.json`.

The [30 synthetic profiles](../../evaluations/datasets/synthetic_profiles.json)
passed structural and reference checks. [Evaluation criteria](../../evaluations/evaluation_criteria.md)
define future scoring. No live recommendation accuracy, official source
validity, provider cost, deployment reliability or frontend behaviour was
measured. Test duration does not estimate student response time.

## Task 0.3 measured update

The isolated Pytest suite passed twice on Python 3.14.6 in 3.81s and 3.65s.
All 14 pipeline, 7 authentication and 9 isolation cases passed. No skips.
Statement coverage was 798/1378 (57.9%), branch coverage 128/366 (35.0%)
and combined coverage 53.1%. Combined module coverage was 49% for main,
53% for the agent library and 83% for config. AnyIO and LangSmith issued
deprecation warnings. All 89 runtime pins matched and pip check passed.
The suite measures offline behaviour. Live recommendation quality,
provider usage and deployment performance remain unmeasured.

## Historical Task 0.1 findings

This is a pre-execution baseline. Evidence comes from tracked source, the local
file inventory and installed distribution metadata. No application imports,
test collection, database reads, provider calls or live deployment checks were
performed. No test pass rate, accuracy, latency, token use or cost is measured.
The separate remote backend and production revision remain unverified.

## Local runtime

The default `python` command resolved to a WindowsApps shortcut that could
not start Python in the audit shell. The installed 64-bit CPython 3.14.6
interpreter was accessible directly. To repeat the version check in PowerShell
without importing application modules, use
`& "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\python.exe" -B -P --version`.
No project virtual environment was visible at the repository or backend root.

| Distribution group | Installed versions from importlib.metadata |
| --- | --- |
| Installer | pip 26.2.1 |
| API | fastapi 0.141.1, uvicorn 0.53.0, starlette 1.6.0, pydantic 2.13.4 |
| HTTP and async | httpx 0.28.1, anyio 4.14.2 |
| Workflow | langgraph 1.2.11, langchain-core 1.6.3 |
| Integrations | groq 1.6.0, tavily-python 0.8.4, mcp 2.2.0 |
| Configuration and identity | python-dotenv 1.2.2, PyJWT 2.14.0, passlib 1.7.4, bcrypt 3.2.2 |
| Absent in this interpreter | pytest, pytest-cov, pytest-asyncio |

All 12 direct entries in `backend/requirements.txt` have matching installed
versions in `backend/requirements-lock.txt`. Metadata alone cannot establish
import compatibility, transitive consistency or which interpreter serves production.
The frontend manifest defines dev, build and preview scripts with no test script.

## Existing test entry points and hazards

Paths in this section are relative to `backend/`.

| Entry point | Static inventory | Execution implications |
| --- | --- | --- |
| `test_agent_pipeline.py:60–532` | 14 test functions. The direct runner at 488–532 lists 13, omitting `test_reinitialize_globals_works` at 94. | Direct execution and default pytest discovery would cover different sets. The runner exits with failure on caught test errors. |
| `test_agent_pipeline.py:19–57, 510–521` | Process-specific temporary SQLite filename, table deletion and file cleanup, process environment changes and module reimport. | The custom runner wraps tests with setup and cleanup. Pytest would bypass that wrapper. Cleanup exceptions are suppressed. |
| `test_agent_pipeline.py:420–422` | Rate limiter test imports `main` inside its body without its own isolation setup. | Running this case alone can initialize the API and database. A cached API module can retain references across tests. |
| `test_auth_jwt.py:9–38, 38–118` | Seven scripted HTTP scenarios in `run_tests`, targeting loopback port 8000. Requires a signing secret during import. | Collection can fail before a test runs. Default discovery does not run `run_tests`. Direct execution registers a user on whichever service is listening. Never supply application credentials for isolation tests. |

### Why offline mode alone is insufficient

1. `main.py:32–38` loads backend dotenv settings with override enabled when
   the file exists. This could replace preconfigured test settings. No secret
   values or actual overrides were inspected.
2. `careerpilot_agent_library.py:58–81, 98, 566, 771` reads configuration
   during import. Offline mode gates the two live providers but provides no
   general network barrier and does not stop the HTTP authentication script.
3. `careerpilot_agent_library.py:222–237, 2026–2033, 2451` constructs global
   clients and initializes SQLite. `main.py:72–86` initializes auth tables.
   Both root and backend database filenames exist. The library default resolves
   relative to the backend module. Neither database was opened for this audit.

## Functional checks for the first isolated run

All outcomes below are pending execution. Known defects are source observations,
not measured test failures. Keep defect checks separate from intended behaviour.

| Check | Expected behaviour | Source evidence or risk |
| --- | --- | --- |
| Signup and login | Valid test account authenticates, wrong passwords and expired tokens fail | main.py:288–473. Exercise with an isolated signing key. |
| Assessment | One submission yields one owned, completed report | main.py:476–520 and careerpilot_agent_library.py:1471–1475, 1905–1908, 2042–2043. Early writes and second-resolution IDs need concurrent and interrupted cases. |
| Report access | Only owner can list and retrieve reports in every format | main.py:523–576 lacks authentication on both routes. |
| Mentor | Only owned context enters chat and starters. History respects requested scope. | main.py:693–700 and careerpilot_agent_library.py:430–445, 2140–2154. Supplied session lookup lacks ownership checks. |
| Processing | Retakes and retries resolve their exact completed run | frontend/src/pages/ProcessingPage.jsx:75–151 expects arrays while frontend/src/services/api.js:267–290 normally returns an envelope. |
| Provider outage | No unsupported information gains a verified label | careerpilot_agent_library.py:580–598, 1752–1818 and frontend/src/utils/pathwayParser.js:174–177, 378 onward contain fallback paths. |
| Account controls | Saved changes survive reload and confirmed deletion removes access and authorized records | frontend/src/pages/ProfileSettingsPage.jsx:66–69, 411–420 shows success or logs out without those server actions. |

## AI quality and performance measurement plan

Use versioned synthetic cases across PCM, PCB, Commerce and Arts. Include
missing marks, unclear budget periods, conflicting interests, stale evidence
and unavailable providers. Preserve reviewed expected constraints independently
of the model. For every shortlisted option, check the following.

- Explain which supplied facts support the recommendation and why alternatives
  ranked differently. Separate preference judgments from factual requirements.
- Verify subject and exam eligibility against the correct cycle. Mark missing
  criteria unknown. Do not infer guaranteed admission.
- Recalculate total cost, budget period and funding gap. Keep unconfirmed
  scholarships separate. Show the assumptions behind each amount.
- Match each material claim to a supporting passage, source and effective date.
  Record unsupported claims, contradictions and justified abstentions separately.
- Repeat equivalent cases and compare ranking stability, explanation consistency
  and usefulness. A mock response tests handling only. Real factual accuracy
  requires reviewed reference evidence and separately approved evaluation.

For each later run, record revision, fixture ID, provider mode, model and prompt
version, completion status, elapsed time, retries, model and search calls,
database operations, input/output tokens and cost when available. Report sample
size, failures, median and p95 separately by mode. Mark unavailable metrics
unmeasured. Never mix fixture timings with live provider results.

## Historical Task 0.1 gate (completed in Tasks 0.2–0.3)

Task 0.2 should isolate configuration before import, prevent normal dotenv
loading in tests, require a unique temporary database path before any connection,
use synthetic identities, block network access and restore process state on
failure. Verify isolation with disposable sentinel resources and deny unexpected
paths before any write. Keep the HTTP script outside default discovery until
it can target an isolated test application. Reconcile the omitted test and
approve any dependency changes separately before standardizing the runner.
