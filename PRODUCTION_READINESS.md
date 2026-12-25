# Earlier frontend readiness review

This snapshot predates the privacy and colour updates. See [current validation](docs/engineering/v2-validation.md) for the latest test results.

**Last updated:** 2026-12-25
**Design revision:** Cobalt Manga Editorial V1.1
**Scope note:** Frontend implementation verified directly; backend audit is read-only per repository instructions (no backend files modified).

---

## 1. Backend Connectivity Findings (Verified)
- **Root cause of `Offline preview` banner:** `frontend/vite.config.js` proxies `/api/*` → `http://127.0.0.1:8000/*`. `frontend/src/services/api.js` probes `/api/health`. When running `npm run dev` without starting `uvicorn` (`backend/main.py`) on port `8000`, `/api/health` returns a proxy/network error and `BackendStatusBar` accurately notifies the user.
- **Verified healthy behavior:** When `uvicorn` runs (verified during Playwright E2E against `127.0.0.1:18932`), the banner stays hidden and all auth, assessment, report, mentor, settings, and catalogue endpoints succeed.
- **Fallback behavior:** Public landing content, sample report previews, and **CareerPilot Guide** (rules-based mode) remain usable while offline; `/explore` operates client-side once the catalogue loads.

## 2. Design System & Accessibility Status
| Area | Status | Evidence |
| :--- | :--- | :--- |
| Cobalt Manga Editorial V1.1 tokens (light `#F5F3ED` + dark `#121212`) | Verified | `frontend/src/index.css`, `frontend/tailwind.config.js` |
| Bundled local editorial fonts (zero CDN dependency) | Verified | `Bodoni Moda Variable`, `Geist`, `Barlow Condensed`, `IBM Plex Mono` |
| Hero ink-black spread + single dominant CTA + live task demo | Verified | `frontend/src/components/home/Hero.jsx` |
| Zero blank/hidden sections (ScrollTrigger `opacity: 0` trap fixed) | Verified | `frontend/src/hooks/useGSAPReveal.js` (`hiddenSections: 0`) |
| Illustration overflow clipping (no text overlap) | Verified | `frontend/src/components/editorial/MangaIllustrations.jsx` |
| 8-breakpoint responsive sweep (`320px`–`2560px`) | Verified | All `overflow: false` |
| Theme-aware skeleton primitives | Verified | `frontend/src/components/common/Skeleton.jsx` (18 primitives) |
| Reduced motion (`prefers-reduced-motion`) | Verified | CSS + GSAP guards |
| CareerPilot Guide + Spotlight Tour | Verified | `guideRegistry.js`, `guideEngine.js`, `GuidedTour.jsx`, `WelcomePrompt.jsx` |

## 3. Security & Privacy Review
- **Implemented (verified in repository):**
  - Password hashing via `passlib` (`bcrypt_sha256`, `bcrypt` deprecated) in `backend/main.py`.
  - JWT (`HS256`) enforcing ≥32-byte `JWT_SECRET`, `iss`/`aud` claims, SQLite `auth_sessions` (`jti`), 1-hour idle timeout, 24-hour expiry.
  - Under-18 safe path via `/explore` (**Explore Privately** — zero account required, client-side only).
  - Strict internal route allow-list (`isApprovedRoute`) and safety refusals in **CareerPilot Guide**.
  - Guide chat strictly in-memory (not persisted to browser storage); `/report/:id` mentor history requires explicit save consent.
  - Session storage scoped to tab (`careerpilot_session_v2`), cleared on logout/deletion/expiry.
- **Not yet verified / deferred (requires backend & infra changes):**
  - Migration to Argon2id (optional upgrade from existing `bcrypt_sha256`).
  - CSRF cookie review if switching away from `Authorization: Bearer` tokens.
  - Automated CI secret scanning & dependency vulnerability remediation (`npm audit` reported 7 existing advisories in transitive deps).

## 4. AI & Recommendation Architecture
- **Active engine (v2):** Deterministic keyword + negation scoring across 27 paths (`+4` goal, `+3` interest, `+2` subject; max `9 / 9`; EN/HI/ML negation clauses; marks kept separate from preference scoring).
- **Verified references:** 27 reviewed public institution/syllabus entries.
- **Honesty boundary:** Legacy multi-agent LLM pipeline is disabled by default. Public **CareerPilot Guide** is deterministic rules-based help (no LLM calls from `/` and zero fabricated scores, cutoffs, or rankings).
- **Planned (requires backend approval):** Schema-validated streaming responses, prompt versioning, token budgeting, and evaluation harness for optional LLM mentor endpoints.

## 5. Performance, Caching & Scalability
- **Implemented:**
  - Route-level code splitting (`React.lazy` + `Suspense` with `SkeletonPage` fallbacks).
  - Vendor chunking (`vendor-react`, `vendor-animation`, `vendor-icons`).
  - Zero external font/image CDN calls; self-hosted `.woff2` font subsets.
  - Inline SVG ink artwork (zero raster LCP stalls).
  - Client-side offline calculation in `/explore`.
- **Not yet implemented (requires backend/infra approval):**
  - Redis caching for public catalogues (`/v2/directions`, `/v2/demo`) with TTL + invalidation.
  - Search debouncing (`300ms`) & `AbortController` on backend search endpoints (catalogue is small and client-side today).
  - Database migration from SQLite to managed Postgres with connection pooling and indexes for horizontal scaling.
  - Background job queue for optional LLM report generation + idempotency keys.
  - Brotli / CDN headers verification at production host (Cloudflare/Vercel/etc.).
  - Real-user Core Web Vitals (CrUX / RUM) and Lighthouse CLI audits (laboratory Chrome emulation only so far).

## 6. Reliability & Observability
- **Implemented:** Health endpoint (`/health`), `BackendStatusBar` with manual Retry and automatic 30s re-checks when offline, React `ErrorBoundary`, unit tests (`12/12`), Playwright E2E suite (`6/6` desktop + phone).
- **Not yet implemented:** Automated database backups + restore drill, OpenTelemetry tracing, structured correlation-ID logs, P95/P99 latency alerts, CI/CD automated rollback.

## 7. Required Environment Variables (Names Only — No Secret Values)
- **Frontend:** `VITE_API_BASE_URL`, `VITE_DEV_API_BASE_URL`
- **Backend (`backend/.env`):** `JWT_SECRET` (≥32 bytes high entropy), plus optional mail/LLM/search keys when legacy features are enabled.

## 8. Infrastructure Cost Implications
- **Current V1.1 frontend:** Static assets only (free-tier compatible on static hosts / Pages).
- **Optional upgrades (not installed):** Managed Redis, managed Postgres, APM/tracing, or LLM API usage all introduce recurring costs and require explicit approval before provisioning.

## 9. Remaining Limitations
- Visual audits ran in headless Chrome emulation (`320px`–`2560px`), not on physical iOS/Android devices.
- Legacy unused landing modules (`ExplainableIntelligence.jsx`, `FinancialPlanning.jsx`, `InteractiveDemo.jsx`, `FloatingTrendCards.jsx`, `EmeraldShaderCanvas.jsx`, `PathwayNetwork.jsx`) remain in `frontend/src/components/` unimported and tree-shaken out of builds.
