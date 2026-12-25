# Independent review of career directions

The harness is ready. No independent reviewer decisions have been collected. The developer datasets and test fixtures are ineligible for independent scoring.

## Before looking at predictions

An external coordinator selects two career counsellors who did not tune the rules. Keep identities and assignments in a separate restricted register. Use an independent case author and entirely fictional profiles. Do not export accounts or student text. Decide sample size, language mix, coverage across directions, ambiguous cases and acceptance criteria in writing first. Include out-of-catalogue interests, negations, conflicting goals and plausible paraphrases. Avoid duplicating earlier examples.

Use the backend Python environment from the repository root. Create evaluations/private/cases.json locally as a JSON array. Each entry has exactly these keys. Replace the placeholders with a new case.

```json
[{"id":"C0001","language":"en","interests":"<activity>","career_goals":"<goal>","favorite_subjects":"<subjects>"}]
```

Use unique C plus four digits and a language of en, hi, ml, mixed or other. Review every entry manually for identifiers and semantic overlap. Automatic checks only detect selected patterns and normalized duplicates.

1. Run `python evaluations/blind_review.py prepare evaluations/private/round1 --cases evaluations/private/cases.json`. Freeze the Git revision, packet fingerprint and protocol outside the working directory. Preparation does not calculate results.
2. Give each counsellor packet.json and just one blank form, first.json or second.json. Work separately without app access, developer answers or other reviewers' decisions. Pick the single best direction supported by the expressed preferences or CLARIFY when unsupported, conflicting or equally plausible. A favourite subject alone is insufficient. Do not infer ability, admission or affordability. Enter a distinct reviewer code such as R001 and one exact label per case. Keep rationales separately. Return and lock both forms before scoring.
3. Place the completed forms in round1. Run `python evaluations/blind_review.py score evaluations/private/round1`. Retain results.json and the form fingerprints. Matching hashes detect changes against a recorded copy. Reviewer codes alone cannot establish independence.
4. Report counts, both individual match rates (matches_first or matches_second divided by total), agreement and all disputed cases. Consensus accuracy includes CLARIFY. Top-one and top-three use agreed direction cases. Top-three counts visible candidates even for ties. Clarification recall uses agreed CLARIFY cases. A null rate has no denominator. Check language slices and report small samples. Do not generalize to real student outcomes.

This measures ranking only. The evaluator fixes the annual budget to avoid unrelated cost questions. Check education claims and fees separately. After inspecting misses, retire the round from independent testing. Use fresh cases for future revisions. Never commit the private directory.
