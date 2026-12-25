"""Conservative search triage. Search links are never official verification."""
from collections import defaultdict
from datetime import date
import re
from urllib.parse import urlsplit


MESSAGES = {
    "unavailable": "No usable search results. Check the current notice from the issuing authority.",
    "historical": "Older or expired information found. Do not rely on it for the current cycle.",
    "conflicting": "Sources disagree. Confirm the details with the institution before deciding.",
    "unsupported": "No matching source supports the proposed result. Details withheld.",
    "unverified": "Search links only. Confirm eligibility, dates and fees in the current official notice.",
    "example": "Offline example only. Applicability and dates have not been checked.",
}


def safe_url(value):
    if not isinstance(value, str) or re.search(r'[\s\\<>]', value):
        return False
    try:
        parts = urlsplit(value)
        return parts.scheme == "https" and bool(parts.hostname) and not parts.username
    except ValueError:
        return False


def review(rows, selected=None):
    """Only expose links originating in the search. Discard all generated fields."""
    links = {}
    fees = defaultdict(set)
    dates = defaultdict(set)
    historical = False
    for row in rows if isinstance(rows, list) else []:
        if not isinstance(row, dict) or not safe_url(row.get("url")):
            continue
        title, text = row.get("title"), row.get("content")
        if not all(isinstance(v, str) and v.strip() for v in (title, text)):
            continue
        body = (title + " " + text).casefold()
        amounts = r"(?:₹|inr|rs\.?)\s*([\d,]+(?:\.\d+)?)"
        years = [int(y) for y in re.findall(r"\b20\d{2}\b", re.sub(amounts, "", body))]
        if re.search(r"\b(expired|archived|superseded)\b", body) or (years and max(years) < date.today().year):
            historical = True
            continue
        key = " ".join(title.lower().split())
        amounts_found = re.findall(amounts, text.lower())
        if len(amounts_found) == 1:
            fees[key].add(amounts_found[0].replace(",", ""))
        deadlines = re.findall(r"\b20\d\d-\d\d-\d\d\b", text)
        if len(deadlines) == 1 and "deadline" in body:
            dates[key].add(deadlines[0])
        links[row["url"]] = title.strip()

    if any(len(values) > 1 for values in (*fees.values(), *dates.values())):
        return [], "conflicting"
    if historical:
        return [], "historical"
    if not links:
        return [], "unavailable"
    if selected is not None:
        approved = {r["url"] for r in selected if isinstance(r, dict)
                    and safe_url(r.get("url")) and links.get(r["url"]) == r.get("title")}
        links = {url: title for url, title in links.items() if url in approved}
        if not links:
            return [], "unsupported"
    return [{"title": title, "url": url, "verification_status": "unverified"}
            for url, title in links.items()], "unverified"


def research_markdown(pathway):
    sections = []
    for key, heading in (("entrance_exams", "Entrance Exams"), ("colleges", "Colleges"),
                         ("scholarships", "Scholarship Opportunities")):
        status = pathway.get("research_status", {}).get(key, "unavailable")
        lines = ["## " + heading, MESSAGES[status]]
        for item in pathway.get(key + "_data", []):
            if status == "unverified" and safe_url(item.get("url")):
                lines.append("- <" + item["url"] + ">")
            elif status == "example":
                lines.append("- Example only: " + item["title"])
        sections.append("\n".join(lines))
    return "\n\n".join(sections)
