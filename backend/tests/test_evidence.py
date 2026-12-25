from datetime import date, timedelta
import json
from pathlib import Path

import pytest
from guidance import rank
import pathways

pytestmark = [pytest.mark.offline, pytest.mark.evaluation]
dataset = Path(__file__).resolve().parents[2] / "evaluations/datasets/career_challenge.json"


@pytest.mark.parametrize("interest,goal,subject,expected", [
    row for path in (dataset, dataset.with_name("additional_cases.json"))
    for row in json.loads(path.read_text(encoding="utf-8"))
])
def test_direction(interest, goal, subject, expected):
    result = rank(dict(interests=interest, career_goals=goal, favorite_subjects=subject,
                       budget="INR 80000 per year"))
    assert (None if result["clarify"] else result["choices"][0]["name"]) == expected


@pytest.mark.parametrize("topic", pathways.SOURCES)
def test_reference_lifetime(topic):
    entry = pathways.SOURCES[topic]
    reviewed = date.fromisoformat(entry["reviewed"])
    assert entry["label"] and entry["section"] and entry["fact"]
    assert pathways.reviewed_source(topic, reviewed + timedelta(days=90))["current"]
    for days in (-1, 91):
        stale = pathways.reviewed_source(topic, reviewed + timedelta(days=days))
        assert not stale["current"] and entry["fact"] not in stale["fact"]


def test_refresh_replaces_saved_urls(monkeypatch):
    name = "Software development"
    old = dict(version=2, choices=[dict(name=name, source="old")],
               sources={"old": {"url": "https://example.invalid"}})
    assert pathways.refresh(old)["sources"][name]["url"] == pathways.SOURCES[name]["url"]
    monkeypatch.setitem(pathways.SOURCES[name], "url", "https://www.ignou.ac.in.example.invalid")
    with pytest.raises(ValueError):
        pathways.reviewed_source(name)
