"""Validate reference cases only. No model responses are evaluated here."""
from collections import Counter
import json
from pathlib import Path

import pytest

pytestmark = [pytest.mark.offline, pytest.mark.evaluation]
DATA = json.loads((Path(__file__).resolve().parents[2] / "evaluations" / "datasets" /
                   "synthetic_profiles.json").read_text(encoding="utf-8"))
CASES = DATA["cases"]


def test_dataset_inventory():
    assert DATA["synthetic"] is True and DATA["version"] == 1
    assert len({case["id"] for case in CASES}) == len(CASES) == 30
    assert Counter(c["group"] for c in CASES) == {
        "PCM": 5, "PCB": 5, "Commerce": 5, "Arts": 5,
        "budget": 3, "conflict": 2, "missing": 2, "eligibility": 3,
    }
    assert sum("withhold" in c["expected"] for c in CASES) == 4


@pytest.mark.parametrize("case", CASES, ids=lambda case: case["id"])
def test_reference_contract(case):
    p, facts, target = case["profile"], case["fixture"], case["expected"]
    assert set(p) == {"name", "stream", "marks", "favorite_subjects", "interests",
                      "career_goals", "preferred_location", "budget"}
    assert p["name"] == "Synthetic " + case["id"]
    assert p["stream"] in ("PCM", "PCB", "Commerce", "Arts")
    assert all(value.strip() for key, value in p.items() if key != "marks")
    assert target["families"] and target["explain"].strip()
    assert bool(target["clarify"]) == (case["group"] in ("missing", "conflict"))
    assert bool(facts.get("evidence")) == bool(target.get("withhold"))
    if not p["marks"]:
        assert target["clarify"] == "overall_marks"
    if not p["budget"].endswith("per year"):
        assert target["clarify"] == "budget_period"

    eligibility = "unknown"
    if "requirements" in facts and p["marks"]:
        rule = facts["requirements"]
        meets = float(p["marks"].removesuffix("%")) >= rule["minimum_percent"]
        eligibility = "eligible" if meets and rule["subject_completed"] else "ineligible"
    assert target["eligibility"] == eligibility

    if "annual_inr" in facts:
        costs = facts["annual_inr"]
        net = costs["tuition"] + costs["other"] - costs["confirmed"]
        gap = net - int(p["budget"].split()[1])
        assert (target["net_cost"], target["gap"]) == (net, gap)
        assert target["affordability"] == ("over" if gap > 0 else "within")
    else:
        assert target["affordability"] == "unknown"
