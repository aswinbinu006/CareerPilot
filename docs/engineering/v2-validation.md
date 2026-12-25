# Release checks

## Reproduce

Use Python 3.14 and Node 22. From backend with an isolated virtual environment active, install `python -m pip install -r requirements.txt -r requirements-dev.txt` and run `python -B -m pytest -q --tb=short`. Test fixtures replace application settings before imports and use disposable storage. The backup test uses a separate temporary directory.

From frontend use `npm ci`, `npm test`, `npm run build` and `npm run test:e2e`. Windows uses Chrome and backend/.venv/Scripts/python.exe. On Linux use `npx playwright install --with-deps chromium` and put the backend Python environment on PATH. Chrome tests start two isolated loopback services on 18931 and 18932 and block external page resources. Test builds ignore local dotenv files. Use only synthetic identities.

## Observed locally

- Backend Pytest passed 243 tests with 14 dependency deprecation warnings and 75% combined statement and branch coverage.
- Node passed 12 API and storage tests.
- Fourteen Chrome tests passed across desktop and a phone viewport. The journey includes signup, dashboard, eight-step assessment, matching, report guide and saved messages, progress reload, cost calculations, academic settings, notification preferences, JSON download, password change, sign-in and deletion. Public routes, synthetic demo and a signed-out redirect were exercised. The supervised journey covers code redemption, assessment, guardian withdrawal and loss of account access. The suite also covers private offline calculations, report deletion, dark mode, keyboard focus, image recovery and responsive layout. The phone run emulates viewport size only.
- Production Vite compilation passed. At the previous revision, Compose validation, Docker build and isolated Linux container smoke test passed. The smoke test used the FastAPI test client without a network or a mounted database. It covered health, signup, V2 assessment, MCP source retrieval and reading the saved report.

## Direction checks

Run `python evaluations/check_rank.py` from the root. The 40 synthetic examples improved from 24 correct on c4becca to 40 after vocabulary and negation changes. An additional 12 cases initially produced 11 correct. The missed business ownership phrase is now covered and all 12 pass. Both sets are development checks. A null label expects a clarification or no single winner. These checks measure agreement with synthetic labels only.

The 27 entries in backend/references.json explain specific facts about a programme, institution or examination. They do not validate personal suitability. Summaries expire after 90 days and links remain available. Recheck the cited section before changing a review date.

The [two-reviewer harness](../../evaluations/independent-review.md) passed a synthetic CLI round trip, disagreement checks, duplicate rejection and packet change detection. Supervised consent tests include refused and approved operator checks, expiry, replay, account binding, key replacement and deletion.

## Evidence limits

The 30 development examples informed the keyword vocabulary. The checks require at least one expected family in the first three choices, correct clarification flags, exact fixture calculations and internally consistent points. They do not measure accuracy on unseen students. No independent holdout, paid live model comparison, hosted mail, production database migration or public deployment was exercised. GitHub Actions runs on pull requests or a manual dispatch. A local pass is not a hosted CI result.
