# Release checks

## Reproduce

Use Python 3.14 and Node 22. From backend with an isolated virtual environment active, install `python -m pip install -r requirements.txt -r requirements-dev.txt` and run `python -B -m pytest -q --tb=short`. Test fixtures replace application settings before imports and use disposable storage. The backup test uses a separate temporary directory.

From frontend use `npm ci`, `npm test`, `npm run build` and `npm run test:e2e`. Windows uses Chrome and backend/.venv/Scripts/python.exe. On Linux use `npx playwright install --with-deps chromium` and put the backend Python environment on PATH. Chrome tests start two isolated loopback services on 18931 and 18932 and block external page resources. Test builds ignore local dotenv files. Use only synthetic identities.

## Observed locally

- Backend Pytest passed 155 tests with 14 dependency deprecation warnings and 73% combined statement and branch coverage.
- Node passed 12 API and storage tests.
- Four Chrome tests passed across desktop and a phone viewport. The journey includes signup, dashboard, eight-step assessment, matching, report guide and saved messages, progress reload, cost calculations, academic settings, notification preferences, JSON download, password change, sign-in and deletion. Public routes, synthetic demo and a signed-out redirect were exercised. The phone run emulates viewport size only.
- Production Vite compilation, Compose validation, Docker build and isolated Linux container smoke test passed. The smoke test used the FastAPI test client without a network or a mounted database. It covered health, signup, V2 assessment, MCP source retrieval and reading the saved report.

## Evidence limits

The 30 development examples informed the keyword vocabulary. The checks require at least one expected family in the first three choices, correct clarification flags, exact fixture calculations and internally consistent points. They do not measure accuracy on unseen students. No independent holdout, paid live model comparison, hosted mail, production database migration or public deployment was exercised. GitHub Actions runs on pull requests or a manual dispatch. A local pass is not a hosted CI result.
