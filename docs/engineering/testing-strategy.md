# Offline backend isolation

Task 0.2B supersedes the import and test-runner hazards in the historical
V1 baseline for the updated scripts. From the repository root in PowerShell
run the isolation checks in a fresh interpreter.

```powershell
Set-Location backend
& .\.venv\Scripts\python.exe -B -m unittest tests.test_isolation -v
```

## Lifecycle

Enter `tests.isolation.isolated_backend()` before importing main or
careerpilot_agent_library. Never import either at test module scope.
Each context creates a private temporary directory, replaces the process
environment with minimal settings and supplies validated offline configuration
with an ephemeral signing key. The test flag alone fails closed. Dotenv is
skipped. Normal API and agent dotenv precedence remains separate.

Both application entry points share the same temporary test.db. Checks
reject alternate SQLite targets before connection. Application connections
close after transaction handling. Close any test-owned connections explicitly
with contextlib.closing. Never keep application objects or running threads
past scope exit. The harness removes backend module imports, restores patched
state and removes its temporary directory on success or exception.

Run serially. Environment, module cache and network patches are process-wide.
Common Python DNS, outgoing socket and SQLite entry points are guarded.
Windows asyncio needs the standard library socketpair loopback operation.
The exception is scoped to its constructing thread. Ordinary direct localhost
connections remain blocked. This is not a security sandbox for native code,
subprocesses, previously captured callables or untrusted tests.

## Task 0.2B evidence

Nine unittest checks passed locally on Python 3.14.6. They exercise startup
without dotenv, configuration restoration, missing and disallowed paths,
offline clients, separate accounts and signing keys across contexts, failure
cleanup, network restrictions and an in-process authenticated HTTP request.
The ordinary configuration check mocks dotenv. No deployment was exercised.
LangSmith emitted an asyncio deprecation warning.

## Task 0.3 offline suite

From backend, after installing the locked runtime, use PowerShell.

```powershell
& .\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
& .\.venv\Scripts\python.exe -B -m pytest -q
```

Pytest replaces the two standalone runners. Use -m security, -m workflow
or -m isolation for targeted checks. Live cases are excluded by default.
Use --cov-report=json:coverage.json for exact line and branch counts.
Coverage excludes tests, fixtures and the virtual environment.
The shared backend/conftest.py provides a fresh backend_context per case.
Request client for disposable HTTP tests or registered_student for signup.
The unittest isolation checks manage their own contexts. Avoid nesting.

## Task 0.4 provider checks

The providers fixture in tests/conftest.py attaches mock SDK clients to
isolated Groq and Tavily adapters. Real response parsing, fallback routing
and concurrent research run without external service access.
The full run had 37 passes and four strict expected failures (55% coverage).
Run `python -m pytest tests/test_providers.py --runxfail` in the active
backend environment to reproduce all four failures directly. Empty search
is described as live retrieval. Expired, conflicting and invented college
results can escape without qualification. Only EvidenceFailure is expected.
Remove each strict marker when the corresponding behaviour is corrected.

## Task 0.5 security regression baseline

The 19 synthetic checks in tests/test_security_regression.py passed 8 cases
covering protected operations, mismatched identities and history isolation.
Running with --runxfail confirmed 11 failing cases. Three report reads lacked
an authentication challenge. Four report variants, mentor starters and chat
returned another account's fixture. An assessment error exposed exception text
and a fixed clock produced duplicate session IDs. These are local results.
Only PolicyFailure is marked as expected, with strict passes for follow-up.
The full run had 45 passes and 15 expected failures including Task 0.4,
with 63% combined coverage. Keep real student access gated pending fixes.
