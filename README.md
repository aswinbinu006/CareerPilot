# CareerPilot AI · V2

A Class 12 career exploration app for students in India. Compare fields using your own interests and goals, check costs against a budget, and try a small activity before choosing a programme.

[Local setup and deployment](docs/deployment.md) · [Test results and limitations](docs/engineering/v2-validation.md) · [Engineering handoff](docs/handoff/README.md)

## Try it

Start the Docker API and Vite frontend using the setup guide. Open /explore for private, browser-only choices and cost calculations. Saved accounts require either adult self-declaration or [supervised guardian consent](docs/guardian.md). Open /demo for a fictional example without registering. For an end-to-end trial create a synthetic account and complete the eight-step assessment.

## How the report works

- React sends an authenticated request with consent and a request ID. FastAPI checks identity, validates fields and persists the report in SQLite.
- A LangGraph workflow compares goal, interest and subject keywords across 27 career directions. Each field scores once per direction with weights 4, 3 and 2. Equal scores appear alphabetically with no preferred winner. A subject alone cannot produce a match. A score measures phrase overlap. It cannot establish aptitude or predict admission.
- The official Python MCP client discovers a read-only in-process reference tool and requests only public topic codes. The workflow uses bounded concurrent lookups and 27 reviewed references in [the catalogue](backend/references.json). No personal details go to the reference tool. Missing evidence is marked unavailable.
- The report includes a project for each direction, optional progress tracking, a calculator using annual costs and confirmed aid, and a check against prerequisites the student enters. The report guide answers supported questions from saved results. Saving new messages is optional.
- Account settings cover academic profile, notification preferences, password changes, JSON export and transactional deletion. Email verification and recovery require a configured SMTP sender.

## Project layout

| Directory | Purpose |
| --- | --- |
| backend | FastAPI, scoring, agent graph, reference tools, account management, snapshot utility and tests |
| frontend | React, Vite, Playwright and Pages headers |
| evaluations | Synthetic development examples and evaluation criteria |
| docs | Deployment, release checks and engineering notes |

## Independent evaluation

The [blind review guide](evaluations/independent-review.md) explains how two independent counsellors can assess new fictional cases before seeing results. Independent scores are pending.

## Scope

This is a tested local release candidate. The current student workflow is deterministic. The older Groq and Tavily workflow is retained for comparison and disabled in the Docker deployment. Do not treat historical reports as verified. Live educational validation, independent evaluation and public enrollment checks remain open. Use synthetic data until those reviews are complete.
