"""Deterministic exploration, with explicit separation between preference and admission."""
from dataclasses import dataclass
from decimal import Decimal
import re

from pydantic import BaseModel, ConfigDict, Field


@dataclass(frozen=True)
class Path:
    name: str
    signals: str
    subject: str
    exercise: str
    source: str = "university"


PATHS = (
    Path("Software development", "programming|coding|apps|software|developer|web development|technology company|computer science|ai startup", "computer science|informatics", "Build a small revision planner. Compare the time you enjoy spending on debugging with the time you enjoy designing screens.", "engineering"),
    Path("Electronics", "circuits|robotics|embedded|electronics|hardware", "physics|electronics", "Simulate a light sensor and change its threshold. Compare programmes by their hardware labs and embedded coding projects.", "engineering"),
    Path("Data analytics", "data|statistics|charts|analytics|machine learning|artificial intelligence|mathematical modeling", "mathematics|statistics", "Plot a public dataset, explain one trend, and identify a possible confounder. Compare statistics modules with programming modules."),
    Path("Architecture", "buildings|scale models|architecture|spatial design|interior design", "drawing|fine arts", "Sketch an accessible classroom to scale. Test walking routes and check studio workloads and entrance requirements separately."),
    Path("Environmental engineering", "water|environmental|renewable|pollution|sustainability", "chemistry|environmental science", "Diagram water treatment and compare a process design assignment with a field sampling project.", "engineering"),
    Path("Nursing", "patient|patients|bedside|nursing|caregiving", "nursing", "Interview a nurse about supervised patient contact and shifts. Compare clinical placement requirements with a laboratory route."),
    Path("Clinical medicine", "doctor|medical practice|clinical medicine|mbbs|physician|patient care", "biology", "Compare patient-facing work with research. Ask a clinician about supervision, training length and typical duties.", "medical"),
    Path("Pharmacy", "drug|medicines|formulation|pharmacy|pharmaceutical", "pharmacy", "Compare formulation and quality assurance modules. Ask how laboratory work differs from prescribing."),
    Path("Ecology", "wildlife|habitats|ecology|conservation biology|biodiversity", "botany|zoology", "Record local plant diversity along two routes. Compare the effects of sampling method and location."),
    Path("Physiotherapy", "sports injury|mobility|physiotherapy|rehabilitation", "physical education", "Compare movement science modules and supervised placements. Ask a practitioner how they track recovery."),
    Path("Food science", "food|nutrition|dairy", "home science", "Trace quality checks from sourcing to packaging. Compare laboratory testing with production quality control."),
    Path("Accounting", "audit|ledgers|accounts|accountant|accounting|bookkeeping|accountancy", "accountancy|accounting", "Reconcile a sample ledger against receipts. Document mismatches and compare audit work with financial reporting.", "accounting"),
    Path("Economics", "inflation|economic|economics|economic policy|economist", "economics", "Use a price series to compare nominal and real changes. Check the mathematics prerequisites for each course."),
    Path("Entrepreneurship", "shop|retail|brand|startup|entrepreneur|business management|marketing|mba", "business studies", "Estimate unit cost and demand for a school shop. Compare customer interviews with inventory planning."),
    Path("Logistics", "deliveries|supply chains|logistics|transport", "logistics", "Plan delivery routes with a stock limit. Compare total distance with on-time deliveries."),
    Path("Financial analysis", "financial|investment|investing|stocks|banking|business performance|finance|company accounts", "finance", "Compare two sample income statements and explain margin changes. Contrast analysis work with sales."),
    Path("Journalism", "interviewing|news|journalism|reporting|media", "journalism", "Interview two people about the same event and verify each claim before writing a short report."),
    Path("Heritage conservation", "museum|historical objects|heritage|artifacts", "history", "Create a catalogue entry for a family object. Compare preservation tasks with historical research."),
    Path("Law", "legal|law|rights|advocacy|lawyer", "legal studies", "Write both sides of a debate. Check professional qualification rules separately from the degree syllabus.", "law"),
    Path("Animation", "storyboards|animated|animation|illustration|storytelling", "fine arts", "Draw a six-frame story, test whether a reader understands it without captions and revise your portfolio."),
    Path("Psychology", "psychology|learning|behaviour|behavior|counselling|mental health", "psychology", "Compare two explanations of how people learn. Check licensing rules separately for any clinical role."),
    Path("Laboratory science", "lab|laboratory|diagnostics|biomedical|scientific research|testing", "biotechnology", "Compare a diagnostic workflow with a research experiment. Check how each programme teaches quality control."),
    Path("Publishing", "books|writing|editing|author|editing stories", "literature|english", "Edit a short article twice, first for structure and then for accuracy. Ask the author to review your changes."),
    Path("Archival studies", "archives|catalogue|historical collections|archival", "history", "Organize a small document collection and record dates, provenance and access restrictions."),
    Path("Genetics", "genetics|inheritance|genomics|dna", "genetics", "Map a fictional inheritance example. Compare molecular biology labs and computational genetics assignments."),
    Path("Interaction design", "product design|ui|ux|design|creative direction|creative arts", "design", "Prototype an accessible form and watch a volunteer try it. Compare usability testing with coding the interface."),
    Path("Public policy", "policy|governance|upsc|civil services|administrative", "political science|sociology", "Compare two local policy proposals using costs and outcomes. Check recruitment criteria independently."),
)


class AnnualCost(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    tuition: int = Field(ge=0, le=100000000)
    other: int = Field(ge=0, le=100000000)
    confirmed: int = Field(ge=0, le=100000000)
    pending: int = Field(default=0, ge=0, le=100000000)


class Requirement(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    minimum_percent: float = Field(ge=0, le=100, allow_inf_nan=False)
    required_subject: str = Field(min_length=1, max_length=80)
    subject_completed: bool


def compare(profile, annual_inr=None, requirements=None):
    result = dict(affordability="unknown", eligibility="unknown", clarify=None)
    budget = profile.get("budget", "").strip().lower().replace(",", "")
    amount = re.fullmatch(r"(?:inr|₹)?\s*(\d{1,9})\s*(?:per year|/year|annually)", budget)
    if re.fullmatch(r"(?:inr|₹)?\s*\d+", budget):
        result["clarify"] = "budget_period"
    if annual_inr and amount:
        cost = AnnualCost.model_validate(annual_inr)
        net = max(0, cost.tuition + cost.other - cost.confirmed)
        gap = net - int(amount[1])
        result.update(net_cost=net, gap=gap, affordability="over" if gap > 0 else "within")
    if requirements:
        rule = Requirement.model_validate(requirements)
        mark = re.fullmatch(r"(\d{1,3}(?:\.\d+)?)\s*%?", profile.get("marks", "").strip())
        if not rule.subject_completed:
            result.update(eligibility="ineligible", reason="required_subject")
        elif not mark or Decimal(mark[1]) > 100:
            result["clarify"] = "overall_marks"
        else:
            passed = Decimal(mark[1]) >= Decimal(str(rule.minimum_percent))
            result.update(eligibility="eligible" if passed else "ineligible", reason="minimum_percent")
    return result


def rank(profile):
    ranked = []
    for path in PATHS:
        reasons = []
        for field, weight, terms in (("career_goals", 4, path.signals), ("interests", 3, path.signals),
                                     ("favorite_subjects", 2, path.subject)):
            text = profile.get(field, "").lower()
            match = re.search(r"\b(?:" + terms + r")\b", text)
            if match and not re.search(r"\b(?:avoid|dislike|hate|not|no)\s+$", text[:match.start()]):
                reasons.append(dict(field=field, term=match[0], points=weight))
        if reasons:
            ranked.append(dict(name=path.name, points=sum(r["points"] for r in reasons),
                               reasons=reasons, exercise=path.exercise, source=path.source))
    ranked.sort(key=lambda item: (-item["points"], item["name"]))
    interest = profile.get("interests", "").lower()
    goal = profile.get("career_goals", "").lower()
    question = compare(profile)["clarify"]
    if re.search(r"(avoid|dislike|hate) (coding|programming)", interest) and re.search("software|coding", goal):
        question = "goal_priority"
    elif re.search(r"(avoid|dislike) patient", interest) and re.search("bedside|patient", goal):
        question = "patient_contact"
    elif not ranked or ranked[0]["points"] <= 2:
        question = "interests"
    return {"choices": ranked[:3], "clarify": question}
