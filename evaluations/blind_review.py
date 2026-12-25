"""Offline two-reviewer evaluation. Never connect to accounts or external services."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "backend"))
import guidance

FIELDS = ("interests", "career_goals", "favorite_subjects")
LABELS = sorted(p.name for p in guidance.PATHS) + ["CLARIFY"]


def load(path):
    return path.read_text(encoding="utf-8-sig")


def fingerprint(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


def signature(values):
    return tuple(" ".join(re.findall(r"\w+", guidance.normalize(v))) for v in values)


def validate(rows):
    data = ROOT / "datasets"
    known = set()
    for name in ("additional_cases", "career_challenge"):
        known.update(signature(row[:3]) for row in json.loads(load(data / (name + ".json"))))
    for case in json.loads(load(data / "synthetic_profiles.json"))["cases"]:
        known.add(signature([case["profile"][f] for f in FIELDS]))
    ids = set()
    if not isinstance(rows, list) or not rows:
        raise ValueError("Supply a nonempty list.")
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"id", "language", *FIELDS}:
            raise ValueError("Unexpected or missing fields.")
        if not all(isinstance(v, str) and 0 < len(v.strip()) <= 500 and
                   not re.search(r"@|https?://|\d{6}", v) for v in row.values()):
            raise ValueError("Invalid text or possible personal information.")
        key = signature([row[f] for f in FIELDS])
        if (not re.fullmatch(r"C[0-9]{4}", row["id"]) or row["id"] in ids or key in known
                or row["language"] not in {"en", "hi", "ml", "mixed", "other"}):
            raise ValueError("Duplicate, development example, invalid language or invalid ID.")
        known.add(key)
        ids.add(row["id"])


def packet(rows):
    validate(rows)
    return dict(cases=rows, labels=LABELS, ranker=fingerprint(load(Path(guidance.__file__))),
                protocol=fingerprint(load(Path(__file__))))


def prepare(rows, folder):
    bundle = packet(rows)
    folder.mkdir(parents=True, exist_ok=False)
    ballot = dict(packet=fingerprint(bundle), reviewer="", answers={r["id"]: "" for r in rows})
    for name, value in (("packet", bundle), ("first", ballot), ("second", ballot)):
        (folder / (name + ".json")).write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding="utf8")
    print("Record this packet fingerprint before review:", fingerprint(bundle))


def score(bundle, first, second):
    if bundle != packet(bundle["cases"]):
        raise ValueError("Protocol or scoring rules changed. Restore the frozen revision.")
    rows = bundle["cases"]
    for ballot in (first, second):
        if (ballot["packet"] != fingerprint(bundle) or not re.fullmatch(r"R[0-9]{3}", ballot["reviewer"])
                or set(ballot["answers"]) != {r["id"] for r in rows}
                or any(label not in LABELS for label in ballot["answers"].values())):
            raise ValueError("Wrong packet or incomplete review.")
    if first["reviewer"] == second["reviewer"]:
        raise ValueError("Two distinct reviewers required.")
    groups = {}
    disagreements, misses = [], []
    for row in rows:
        case = row["id"]
        expected = first["answers"][case]
        agreed = expected == second["answers"][case]
        if not agreed:
            disagreements.append(case)
        result = guidance.rank(dict({k: row[k] for k in FIELDS}, budget="INR 80000 per year"))
        options = result["choices"]
        tied = len(options) > 1 and options[0]["points"] == options[1]["points"]
        prediction = "CLARIFY" if result["clarify"] or tied or not options else options[0]["name"]
        if agreed and prediction != expected:
            misses.append(case)
        for group in ("all", row["language"]):
            counts = groups.setdefault(group, dict(total=0, agreed=0, correct=0,
                direction_cases=0, top_one=0, top_three=0, clarification_cases=0, clarified=0,
                abstained=0, matches_first=0, matches_second=0))
            counts["total"] += 1
            counts["abstained"] += prediction == "CLARIFY"
            counts["matches_first"] += prediction == expected
            counts["matches_second"] += prediction == second["answers"][case]
            if not agreed:
                continue
            counts["agreed"] += 1
            counts["correct"] += prediction == expected
            if expected == "CLARIFY":
                counts["clarification_cases"] += 1
                counts["clarified"] += prediction == expected
            else:
                counts["direction_cases"] += 1
                counts["top_one"] += prediction == expected
                counts["top_three"] += expected in [c["name"] for c in options[:3]]
    for counts in groups.values():
        for key, num, den in (("agreement", "agreed", "total"), ("accuracy", "correct", "agreed"),
                              ("top_one_rate", "top_one", "direction_cases"),
                              ("top_three_rate", "top_three", "direction_cases"),
                              ("clarification_recall", "clarified", "clarification_cases")):
            counts[key] = round(counts[num] / counts[den], 4) if counts[den] else None
    return dict(packet=fingerprint(bundle), reviews=[fingerprint(first), fingerprint(second)],
                counts=groups, disputed_ids=disagreements, missed_ids=misses)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["prepare", "score"])
    parser.add_argument("folder", type=Path)
    parser.add_argument("--cases", type=Path)
    args = parser.parse_args()
    if args.action == "prepare":
        if not args.cases:
            parser.error("Supply --cases with independent fictional profiles.")
        prepare(json.loads(load(args.cases)), args.folder)
    else:
        report = score(*(json.loads(load(args.folder / (p + ".json"))) for p in ("packet", "first", "second")))
        with (args.folder / "results.json").open("x", encoding="utf8") as output:
            json.dump(report, output, indent=2)
        print(json.dumps(report["counts"]["all"], indent=2))
