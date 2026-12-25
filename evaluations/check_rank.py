"""Run synthetic direction and abstention checks without opening a database."""
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / "backend"))
from guidance import rank


def evaluate(name):
    rows = json.loads((root / "datasets" / name).read_text(encoding="utf-8"))
    misses = []
    for index, (interest, goal, subject, label) in enumerate(rows, 1):
        result = rank(dict(interests=interest, career_goals=goal, favorite_subjects=subject,
                           budget="INR 80000 per year"))
        choices = result["choices"]
        tied = len(choices) > 1 and choices[0]["points"] == choices[1]["points"]
        prediction = None if result["clarify"] or tied or not choices else choices[0]["name"]
        if prediction != label:
            misses.append((index, prediction, label))
    print(name, len(rows) - len(misses), "/", len(rows), "misses (row, actual, expected)", misses)


if __name__ == "__main__":
    for filename in ("career_challenge.json", "additional_cases.json"):
        evaluate(filename)
