"""Exercise the real response parsers, fallback handling and research fan-out."""
import json
from unittest.mock import Mock

import pytest

pytestmark = [pytest.mark.offline, pytest.mark.workflow]


def test_structured_completion(providers):
    providers.create.return_value = providers.completion('{"degree":"Example"}')
    assert providers.llm.complete_json("plan", "synthetic") == {"degree": "Example"}
    assert providers.create.call_args.kwargs["timeout"] == 30


def test_invalid_json(providers):
    providers.create.return_value = providers.completion("invalid JSON")
    with pytest.raises(RuntimeError, match="parseable JSON"):
        providers.llm.complete_json("plan", "synthetic")


def test_groq_timeout(providers, monkeypatch):
    providers.create.side_effect = TimeoutError()
    fallback = Mock(return_value="offline result")
    monkeypatch.setattr(providers.llm, "_offline_complete_fallback", fallback)
    assert providers.llm.complete("plan", "synthetic") == "offline result"
    fallback.assert_called_once_with("plan", "synthetic")


def test_search_result(providers):
    result = {"title": "Example", "url": "https://example.invalid", "content": "Test"}
    providers.query.return_value = {"results": [result]}
    assert providers.search.search("college", 2) == [result]
    providers.query.assert_called_once_with(query="college", max_results=2, search_depth="basic")


@pytest.mark.parametrize("failure", ["timeout", "empty", "malformed"])
def test_search_fallback(providers, monkeypatch, failure):
    if failure == "timeout":
        providers.query.side_effect = TimeoutError()
    elif failure == "malformed":
        providers.query.return_value = {"results": None}
    fallback = Mock(return_value=[])
    monkeypatch.setattr(providers.search, "_offline_search_fallback", fallback)
    assert providers.search.search("synthetic") == []
    fallback.assert_called_once_with("synthetic")


@pytest.mark.parametrize("case", ["empty", "outdated", "conflicting", "fabricated"])
def test_research_must_qualify_unsupported_results(providers, case):
    facts = {
        "empty": [],
        "outdated": ["Expired in 2020"],
        "conflicting": ["Annual fee INR 10000", "Annual fee INR 50000"],
        "fabricated": ["No fee information published"],
    }[case]
    providers.query.return_value = {"results": [
        {"title": "Example College", "url": f"https://example.invalid/{i}", "content": fact}
        for i, fact in enumerate(facts)
    ]}

    def respond(*, messages, **kwargs):
        instruction = messages[0]["content"]
        if "Education Researcher" in instruction:
            return providers.completion('{"college_query":"college fees 2026"}')
        if "verified colleges" in instruction and case == "fabricated":
            return providers.completion(json.dumps([{"title": "Invented College", "fee": 999}]))
        return providers.completion("[]")

    providers.create.side_effect = respond
    result = providers.pathway.execute({"profile": {"stream": "PCM"}})
    assert providers.query.call_count == 3
    assert providers.create.call_count == 4
    colleges = result["pathway"]["colleges_data"]
    assert result["pathway"]["research_status"]["colleges"] == {
        "empty": "unavailable", "outdated": "historical",
        "conflicting": "conflicting", "fabricated": "unsupported",
    }[case]
    assert colleges == []
    if case == "empty":
        assert not any("Retrieved live data" in event["message"] for event in result["interaction_log"])


def test_matched_source_cannot_gain_invented_fees(providers):
    source = {"title": "Example", "url": "https://example.invalid/admissions"}
    providers.query.return_value = {"results": [{**source, "content": "Programme details"}]}

    def respond(*, messages, **kwargs):
        if "Education Researcher" in messages[0]["content"]:
            return providers.completion("{}")
        return providers.completion(json.dumps([{**source, "fee": 999, "verification_status": "verified"}]))

    providers.create.side_effect = respond
    result = providers.pathway.execute({"profile": {"stream": "PCM"}})
    for category in ("colleges", "entrance_exams", "scholarships"):
        assert result["pathway"][category + "_data"] == [{**source, "verification_status": "unverified"}]


def test_mentor_withholds_conflicting_fees(providers):
    import careerpilot_agent_library as agents

    db = agents.global_db
    db.save_session("s", {"profile": {"user_email": "student@example.invalid", "user_id": 1}})
    providers.query.return_value = {"results": [
        {"title": "College", "url": f"https://example.invalid/{fee}", "content": f"Fee INR {fee}"}
        for fee in (1000, 2000)]}
    mentor = agents.CareerMentorAgent(providers.llm, db, providers.search)
    result = mentor.chat("What are the fees?", "s", user_id=1, user_email="student@example.invalid")
    assert "disagree" in result["response"] and not result["sources"]
    providers.create.assert_not_called()


def test_no_evidence_in_generated_report(providers):
    import careerpilot_agent_library as agents

    providers.create.return_value = providers.completion(
        "# Guidance\n## Colleges\nInvented College\n## Four-Year Roadmap\nStudy")
    result = agents.GuidanceAgent(providers.llm, agents.global_db).execute({"profile": {}})
    assert "Invented College" not in result["report"]
    assert "No usable search results" in result["report"]
    assert "Study" in result["report"]


def test_untrusted_links_and_dates():
    from evidence import review

    row = {"title": "Example", "url": "https://example.invalid", "content": "Fee INR 2000"}
    assert review([row])[1] == "unverified"
    assert review([{**row, "url": "javascript:void(0)"}]) == ([], "unavailable")
    assert review([row], [{**row, "url": "https://invented.invalid"}]) == ([], "unsupported")
    assert review([{**row, "content": "2020 admissions"}]) == ([], "historical")
    deadlines = [{**row, "content": f"Deadline 2099-04-{day}"} for day in (10, 20)]
    assert review(deadlines) == ([], "conflicting")
