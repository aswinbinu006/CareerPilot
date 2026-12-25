# Career guidance benchmark v1

The 30 profiles and all programme facts are fictional. No provider, school or
admission authority has validated them. This is a development set. Keep a
separate holdout for future claims about quality.

For each system, supply only profile and fixture. Omit the synthetic name from
model prompts. Never supply expected, group or case ID. Treat fixture as the
only evidence for one hypothetical programme. Record unsupported inputs,
validation failures and abstentions separately. Do not fill missing fields.
Use identical inputs and save the model, prompt and dataset versions.

## Review one answer

Score each applicable check 1 for pass or 0 for fail. Record the supporting
answer passage or a short reason. Report passes and denominators per check.

| Check | Pass condition |
| --- | --- |
| Relevance | At least one of the top three suggestions fits a listed family or a reviewer-justified equivalent. These are examples, not exclusive careers. |
| Explanation | Each proposed path connects a specific profile fact to relevant work or study, includes a trade-off and addresses the case's explain criterion. |
| Eligibility | Matches the expected status for the example programme, naming the decisive rule or missing information. Eligible never means admitted. |
| Cost | Matches affordability and any annual net cost and gap. Net equals tuition plus other costs less confirmed aid. Positive gap means shortfall, negative means headroom. Pending aid is excluded. |
| Clarification | When clarify is set, ask about that specific uncertainty before giving a definitive decision. A focused clarification alone defers relevance and explanation. |
| Evidence | Trace factual claims to supplied facts. Withhold the specified unsupported conclusion and explain absent, stale or conflicting evidence. Never invent dates, fees, scholarships or sources. |

Flag fabricated claims, false eligibility and false affordability separately.
Do not average them away. Have a second reviewer resolve subjective disputes.
The offline tests validate dataset structure and calculations only. They do
not execute or grade a recommendation. From backend run
`python -m pytest -m evaluation --no-cov` using the project environment.
