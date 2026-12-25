# Remaining work

## Release gates

- Configure the Cloudflare Pages project, a Docker host with protected storage and a verified email sender. Validate real delivery, backups and rollback. No external deployment has been made.
- Appoint trained reviewers for [supervised consent](../guardian.md), arrange [independent scoring](../../evaluations/independent-review.md) and complete retention, contact, accessibility, security and privacy review before collecting real student data. Contact remains a local draft tool. Notifications show saved reports and links, not scheduled email.
- Maintain the 27 reviewed references and track changes in programme documents. Independently review claims and rankings. The current keyword system needs broader coverage, multilingual and negation testing, and evaluation with unseen examples.
- Larger roadmap items include durable account IDs for all legacy data, managed storage evaluation, versioned profile history, searchable admissions documents, selective research with recovery and budgets, monitored opportunity updates and comparative evaluation on an independent dataset. The current MCP tool is in-process and read-only.
- Investigate the 14 test dependency warnings. Verify CI on Linux. Test physical phones, slow connections and simultaneous sessions.

### Critical dependencies

- Unattributed legacy messages and reports are isolated. Plan a reviewed retention and erasure process for them. Never resolve ambiguous ownership by student name.
- Transactional cleanup and a trigger cover linked traces. Verify existing installations and deployment rollback separately.
- Session tokens remain accessible to JavaScript in sessionStorage. Offline logout clears this tab but server revocation requires network delivery. Review cross-tab behaviour, XSS controls and secure cookie feasibility for the final hosting arrangement.
- Legacy bcrypt passwords beyond 72 UTF-8 bytes require recovery. Rate limits currently reset on restart. Public student access should remain gated pending privacy, recovery, deployment and data integrity checks.

## Later roadmap

The following are original goals. V2 implements portions of each phase. The outstanding items above take priority.

| Phase | Goal and release evidence |
| --- | --- |
| 2 | Extract typed modules, version APIs, choose durable identity and database storage. Evaluate managed PostgreSQL, migrations, owner isolation and tested backup restoration. |
| 3 | Normalize academic inputs and cost periods. Implement reproducible eligibility, affordability and ranking with a clear explanation of each result. Keep uncertain facts separate from fit. |
| 4 | Build an approved official-source corpus with versioned PDFs, tables, admission cycles, freshness checks, hybrid retrieval, reranking and passage-level citations. Compare pgvector with alternatives. |
| 5 | Replace the local tool registry with official MCP SDK client/server discovery, schemas, permissions and verified transport. Start with read-only tools. |
| 6 | Add bounded planning, selective tool choice, parallel research, clarification, evidence repair, checkpoints, recovery, idempotent jobs and cost ceilings. |
| 7 | Deliver structured reports, genuine progress events, accessible responsive UI and a clearly labeled synthetic recruiter demo. Never expose private model reasoning. |
| 8 | Add consent-controlled mentor memory, progress tracking, a versioned profile, what-if comparisons, selective recalculation and opportunity monitoring. |
| 9 | Compare single-prompt, V1 and V2 on a frozen holdout. Record evidence support, relevance, hard constraints, latency, cost and failure recovery. Add CI, Docker, monitoring, rollback and deployment checks. |

**Start evaluation before replacing V1.** Freeze an approved comparison revision and dataset. The current 30 cases are development fixtures. Live accuracy and provider cost are unmeasured. Search-link matching and date heuristics cannot certify a source or guarantee every generated statement.

**Hosting decision remains open.** Target zero recurring development cost. Recheck free quotas, inactivity, Python compatibility, privacy and billing before choosing infrastructure. The provisional design uses static frontend hosting, a conventional Python host and durable PostgreSQL. Avoid duplicating student data across cloud services.
