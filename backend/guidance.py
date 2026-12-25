"""Deterministic exploration, with explicit separation between preference and admission."""
from dataclasses import dataclass
from decimal import Decimal
import re
import unicodedata

from pydantic import BaseModel, ConfigDict, Field


@dataclass(frozen=True)
class Path:
    name: str
    signals: str
    subject: str
    exercise: str



PATHS = (
    Path("Software development", "programming|coding|apps|programmer|debugging|python|web applications|websites|app development|software engineering|software|developer|web development|technology company|computer science|ai startup", "computer science|informatics", "Build a small revision planner. Compare the time you enjoy spending on debugging with the time you enjoy designing screens."),
    Path("Electronics", "circuits|robotics|sensors|microcontrollers|arduino|microprocessors|electronic engineering|embedded|electronics|hardware", "physics|electronics", "Simulate a light sensor and change its threshold. Compare programmes by their hardware labs and embedded coding projects."),
    Path("Data analytics", "data science|data scientist|data analysis|data analytics|sports data|data charts|statistics|analytics|spreadsheets|databases|machine learning|artificial intelligence|mathematical modeling", "mathematics|statistics", "Plot a public dataset, explain one trend, and identify a possible confounder. Compare statistics modules with programming modules."),
    Path("Architecture", "buildings|scale models|architect|architects|floor plans|architecture|spatial design|interior design", "drawing|fine arts", "Sketch an accessible classroom to scale. Test walking routes and check studio workloads and entrance requirements separately."),
    Path("Environmental engineering", "water treatment|water purification|wastewater|environmental|renewable|pollution|sustainability", "chemistry|environmental science", "Diagram water treatment and compare a process design assignment with a field sampling project."),
    Path("Nursing", "patient|patients|bedside|nurse|nurses|nursing|caregiving", "nursing", "Interview a nurse about supervised patient contact and shifts. Compare clinical placement requirements with a laboratory route."),
    Path("Clinical medicine", "doctor|doctors|surgeon|surgery|medical practice|clinical medicine|mbbs|physician|patient care", "biology", "Compare patient-facing work with research. Ask a clinician about supervision, training length and typical duties."),
    Path("Pharmacy", "drug|medicines|pharmacist|pharmacology|formulation|pharmacy|pharmaceutical", "pharmacy", "Compare formulation and quality assurance modules. Ask how laboratory work differs from prescribing."),
    Path("Ecology", "wildlife|habitats|habitat|birdwatching|ecologist|ecology|conservation biology|biodiversity", "botany|zoology", "Record local plant diversity along two routes. Compare the effects of sampling method and location."),
    Path("Physiotherapy", "sports injury|mobility|physiotherapist|exercise therapy|physiotherapy|rehabilitation", "physical education", "Compare movement science modules and supervised placements. Ask a practitioner how they track recovery."),
    Path("Food science", "food science|food technology|food safety|food quality|food preservation|nutrition|dairy", "home science", "Trace quality checks from sourcing to packaging. Compare laboratory testing with production quality control."),
    Path("Accounting", "audit|auditor|auditing|ledgers|invoices|accounts|accountant|accounting|bookkeeping|accountancy", "accountancy|accounting", "Reconcile a sample ledger against receipts. Document mismatches and compare audit work with financial reporting."),
    Path("Economics", "inflation|economic|economics|economic policy|economist", "economics", "Use a price series to compare nominal and real changes. Check the mathematics prerequisites for each course."),
    Path("Entrepreneurship", "shop|retail|brand|starting a business|run a business|my own business|start a business|startup|entrepreneur|entrepreneurship|business management|marketing|mba", "business studies", "Estimate unit cost and demand for a school shop. Compare customer interviews with inventory planning."),
    Path("Logistics", "deliveries|supply chains|supply chain|shipments|warehousing|logistics|transport", "logistics", "Plan delivery routes with a stock limit. Compare total distance with on-time deliveries."),
    Path("Financial analysis", "financial|investment|investing|stocks|banking|business performance|finance|company accounts", "finance", "Compare two sample income statements and explain margin changes. Contrast analysis work with sales."),
    Path("Journalism", "interviewing|news|journalism|reporting|journalist|reporter|mass media", "journalism", "Interview two people about the same event and verify each claim before writing a short report."),
    Path("Heritage conservation", "museum|historical objects|artefacts|curator|heritage|artifacts", "history", "Create a catalogue entry for a family object. Compare preservation tasks with historical research."),
    Path("Law", "legal|law|rights|advocacy|lawyer|advocate|courtroom", "legal studies", "Write both sides of a debate. Check professional qualification rules separately from the degree syllabus."),
    Path("Animation", "storyboards|animated|animator|cartoons|animation|illustration|storytelling", "fine arts", "Draw a six-frame story, test whether a reader understands it without captions and revise your portfolio."),
    Path("Psychology", "psychology|child learning|learning styles|psychologist|behaviour|behavior|counselling|mental health", "psychology", "Compare two explanations of how people learn. Check licensing rules separately for any clinical role."),
    Path("Laboratory science", "lab|laboratory|diagnostics|biomedical|medical testing|clinical testing", "biotechnology", "Compare a diagnostic workflow with a research experiment. Check how each programme teaches quality control."),
    Path("Publishing", "books|writing stories|editing books|book editor|author|editing stories|proofreading|proofread|novels", "literature|english", "Edit a short article twice, first for structure and then for accuracy. Ask the author to review your changes."),
    Path("Archival studies", "archives|archivist|manuscripts|catalogue|historical collections|archival", "history", "Organize a small document collection and record dates, provenance and access restrictions."),
    Path("Genetics", "genetics|inheritance|genomics|dna", "genetics", "Map a fictional inheritance example. Compare molecular biology labs and computational genetics assignments."),
    Path("Interaction design", "product design|prefer design|ui|ux|interaction design|user research|prototyping|interface design|creative direction|creative arts", "design", "Prototype an accessible form and watch a volunteer try it. Compare usability testing with coding the interface."),
    Path("Public policy", "public policy|economic policy|governance|upsc|civil services|administrative", "political science|sociology", "Compare two local policy proposals using costs and outcomes. Check recruitment criteria independently."),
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


# Small, explicit vocabulary. Do not send a student's text to translation services.
LOCAL_TERMS = {
    "Software development": ("कोडिंग", "सॉफ्टवेयर", "प्रोग्रामिंग", "കോഡിംഗ്", "പ്രോഗ്രാമിംഗ്", "സോഫ്റ്റ്‌വെയർ"),
    "Electronics": ("रोबोटिक्स", "इलेक्ट्रॉनिक्स", "റോബോട്ടിക്സ്", "ഇലക്ട്രോണിക്സ്"),
    "Data analytics": ("डेटा विश्लेषण", "ഡാറ്റ വിശകലനം"),
    "Clinical medicine": ("डॉक्टर", "चिकित्सक", "ഡോക്ടർ"),
    "Nursing": ("नर्सिंग", "നഴ്സിങ്", "നഴ്സിംഗ്"),
    "Law": ("वकील", "कानून", "അഭിഭാഷക", "നിയമം"),
    "Journalism": ("पत्रकारिता", "समाचार", "പത്രപ്രവർത്തനം", "വാർത്ത"),
    "Accounting": ("लेखांकन", "अकाउंटिंग", "അക്കൗണ്ടിംഗ്"),
    "Psychology": ("मनोविज्ञान", "മനശ്ശാസ്ത്രം"),
    "Animation": ("एनीमेशन", "ആനിമേഷൻ"),
}
NEGATIVE = re.compile(r"\b(?:no|not|never|without|avoid|avoiding|hate|dislike|disliked|reject|don't|isn't|can't|won't|cannot|rather than|instead of)\b")
CLAUSE = re.compile(r"[.;!?\n]|\b(?:but|however|although|yet|except|instead i|i prefer|i like|i enjoy|i want|i love|and enjoy|and like|and prefer)\b|लेकिन|പക്ഷേ")
FIELDS = (("career_goals", 4), ("interests", 3), ("favorite_subjects", 2))


def normalize(value):
    value = unicodedata.normalize("NFKC", value).casefold().replace("’", "'")
    return re.sub(r"[ \t‐‑–—-]+", " ", value).strip()


def find_signal(text, pattern):
    positive = None
    negative = False
    for clause in CLAUSE.split(text.replace("not only ", "")):
        for match in pattern.finditer(clause):
            before = clause[:match.start()]
            after = clause[match.end():]
            if (NEGATIVE.search(before) or re.search(r"नहीं|नापसंद|ഇല്ല|ഇഷ്ടമല്ല|വേണ്ട", clause)
                    or re.match(r" (?:isn't|is not|doesn't|does not|is boring|bores me)", after)):
                negative = True
            elif positive is None:
                positive = match[0]
    return positive, negative


def tokens(path, subject=False):
    phrases = (path.subject if subject else path.signals).split("|")
    if not subject:
        phrases.extend(LOCAL_TERMS.get(path.name, ()))
    terms = "|".join(map(re.escape, sorted(phrases, key=len, reverse=True)))
    return re.compile(r"(?<!\w)(?:" + terms + r")(?!\w)")


PATTERNS = [(path, tokens(path), tokens(path, True)) for path in PATHS]


def rank(profile):
    answers = {key: normalize(profile.get(key, "")) for key, _ in FIELDS}
    ranked, conflicts = [], set()
    for path, pattern, subjects in PATTERNS:
        reasons = []
        negative = False
        for field, weight in FIELDS:
            term, excluded = find_signal(answers[field], subjects if field == "favorite_subjects" else pattern)
            negative |= excluded and field != "favorite_subjects"
            if term and not excluded:
                reasons.append(dict(field=field, term=term, points=weight))
        # Favourite subjects may support an option but cannot create it alone.
        if not any(r["field"] != "favorite_subjects" for r in reasons):
            if negative and any(find_signal(answers[key], pattern)[0] for key in ("interests", "career_goals")):
                conflicts.add(path.name)
            continue
        if negative:
            conflicts.add(path.name)
            continue
        ranked.append(dict(name=path.name, points=sum(r["points"] for r in reasons),
                           reasons=reasons, exercise=path.exercise, source=path.name))
    ranked.sort(key=lambda item: (-item["points"], item["name"]))
    interest = answers["interests"]
    goal = answers["career_goals"]
    question = compare(profile)["clarify"]
    if "Software development" in conflicts:
        question = "goal_priority"
    elif "Nursing" in conflicts or ("avoid patient" in interest and "bedside" in goal):
        question = "patient_contact"
    elif conflicts:
        question = "conflict"
    elif not ranked:
        question = "interests"
    return {"choices": ranked[:3], "clarify": question, "conflicts": sorted(conflicts)}
