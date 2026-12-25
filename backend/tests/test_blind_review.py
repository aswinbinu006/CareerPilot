import json
from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "evaluations"))
import blind_review as review

pytestmark = [pytest.mark.evaluation, pytest.mark.offline]
rows = [dict(id="C0001", language="en", interests="Debugging a school timetable",
             career_goals="Build software for theatre groups", favorite_subjects="Maths"),
        dict(id="C0002", language="other", interests="Unsure what to choose",
             career_goals="Still deciding what to learn", favorite_subjects="Geography")]


def test_blind_round_trip(tmp_path):
    folder = tmp_path / "round"
    review.prepare(rows, folder)
    bundle, first, second = [json.loads(review.load(folder / (n + ".json")))
                             for n in ("packet", "first", "second")]
    assert "predictions" not in bundle
    with pytest.raises(ValueError):
        review.score(bundle, first, second)
    for ballot in (first, second):
        ballot.update(reviewer="R001", answers={"C0001": "Software development", "C0002": "CLARIFY"})
    with pytest.raises(ValueError):
        review.score(bundle, first, second)
    second["reviewer"] = "R002"
    result = review.score(bundle, first, second)
    assert result["counts"]["all"]["accuracy"] == 1
    assert result["counts"]["other"]["top_one_rate"] is None
    second["answers"]["C0001"] = "Law"
    result = review.score(bundle, first, second)
    assert result["disputed_ids"] == ["C0001"]
    assert result["counts"]["all"]["agreement"] == 0.5
    assert result["counts"]["en"]["accuracy"] is None
    bundle["cases"][0]["interests"] = "Edited after review"
    with pytest.raises(ValueError):
        review.score(bundle, first, second)


def test_no_overlap_or_identity_fields():
    for inputs in ([], [rows[0], rows[0]], [dict(rows[0], email="private@example.invalid")],
                   [dict(rows[0], interests="call 123456789")],
                   [dict(rows[0], interests="I enjoy debugging Python scripts",
                         career_goals="I want to develop web applications", favorite_subjects="Computer Science")]):
        with pytest.raises(ValueError):
            review.validate(inputs)
