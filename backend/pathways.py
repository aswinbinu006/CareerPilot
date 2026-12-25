"""Bounded, read-only retrieval over reviewed public information. No student data enters MCP."""
import asyncio
from datetime import date
import json
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from mcp.client import Client
from mcp.server import MCPServer

from pathlib import Path
from urllib.parse import urlsplit
from guidance import PATHS, rank

CORPUS_VERSION = "2026-12-25.1"
ALLOWED_HOSTS = frozenset({
    "www.ignou.ac.in", "study.iitm.ac.in", "coa.gov.in", "www.esed.iitb.ac.in",
    "www.manipal.edu", "neet.nta.nic.in", "www.umu.ac.in", "sigmauniversity.ac.in",
    "www.icai.org", "symbiosisadmissions.sspu.ac.in", "consortiumofnlus.ac.in",
    "nid.edu", "nationalarchives.nic.in", "www.du.ac.in", "www.nid.edu",
})
SOURCES = json.loads(Path(__file__).with_name("references.json").read_text(encoding="utf-8"))
if set(SOURCES) != {p.name for p in PATHS}:
    raise ValueError("Every career direction requires its own source")


def reviewed_source(topic, today=None):
    entry = SOURCES[topic]
    parsed = urlsplit(entry["url"])
    if parsed.scheme != "https" or parsed.netloc not in ALLOWED_HOSTS:
        raise ValueError("Unapproved source origin")
    age = ((today or date.today()) - date.fromisoformat(entry["reviewed"])).days
    current = 0 <= age <= 90
    return {**entry, "version": CORPUS_VERSION, "current": current,
            "fact": entry["fact"] if current else "Review due. Consult the institution directly."}


server = MCPServer("CareerPilot public references")


@server.tool()
def reference(topic: str) -> dict:
    """Return a reviewed reference for a known pathway topic."""
    return reviewed_source(topic)


async def retrieve(topics):
    async with asyncio.timeout(5), Client(server) as client:
        tools = await client.list_tools()
        if {t.name for t in tools.tools} != {"reference"}:
            raise ValueError("Unexpected tools")

        async def lookup(topic):
            reply = await client.call_tool("reference", {"topic": topic})
            if reply.is_error:
                raise ValueError("Reference unavailable")
            result = json.loads(reply.content[0].text)
            if result != reviewed_source(topic):
                raise ValueError("Unknown source")
            return topic, result
        results = await asyncio.gather(*(lookup(topic) for topic in sorted(topics)), return_exceptions=True)
        return dict(pair for pair in results if isinstance(pair, tuple))


QUESTIONS = {
    "conflict": "Your answers both suggest and rule out a direction. Which activity would you actually choose?",
    "budget_period": "Is your budget for one year or for the full programme?",
    "goal_priority": "Would you prefer designing interfaces or writing the code behind them?",
    "patient_contact": "Do you want direct patient care or primarily laboratory work?",
    "interests": "What activity would you choose for a weekend project, and what would you like to make or solve?",
}


class Plan(TypedDict, total=False):
    profile: dict
    choices: list
    conflicts: list
    clarify: str | None
    sources: dict
    question: str
    report: str


def analyse(state):
    return rank(state["profile"])


async def research(state):
    topics = {item["source"] for item in state["choices"]}
    try:
        return {"sources": await retrieve(topics)}
    except Exception:
        # One bounded failure path. Never substitute generated admission facts.
        return {"sources": {}}


def explain(state):
    question = state.get("question") or QUESTIONS.get(state.get("clarify"), "")
    lines = ["# Career exploration", "Points reflect matches to your own words, not an admission probability.",
             "Goal +4, interest +3, favourite subject +2. Each field counts once per option."]
    if question:
        lines.append(question)
    for item in state["choices"]:
        why = " + ".join(f"{r['field'].replace('_', ' ')} ({r['term']}) {r['points']}" for r in item["reasons"])
        lines.extend(["## " + item["name"], f"{why} = {item['points']}/9", item["exercise"]])
        source = state.get("sources", {}).get(item["source"])
        if source:
            lines.extend([source["fact"], f"{source['label']} · {source['section']} · Reviewed {source['reviewed']}", source["url"]])
        else:
            lines.append("No reviewed reference is available.")
    lines.append("Eligibility and affordability remain unverified. Check the current programme rules and fees.")
    return {"report": "\n\n".join(lines), "question": question}


builder = StateGraph(Plan)
builder.add_node("analyse", analyse)
builder.add_node("research", research)
builder.add_node("explain", explain)
builder.add_edge(START, "analyse")
builder.add_conditional_edges("analyse", lambda state: "research" if state["choices"] else "explain",
                              {"research": "research", "explain": "explain"})
builder.add_edge("research", "explain")
builder.add_edge("explain", END)
workflow = builder.compile()


def generate(profile):
    state = asyncio.run(workflow.ainvoke({"profile": profile}, {"recursion_limit": 6}))
    title = state["choices"][0]["name"] if state["choices"] else "Clarify interests"
    if state["conflicts"]:
        title = "Clarify preferences"
    elif len(state["choices"]) > 1 and state["choices"][0]["points"] == state["choices"][1]["points"]:
        title = "Multiple matching directions"
    return {
        "profile": profile, "report": state["report"],
        "recommendation": {"recommended_degree": title, "version": 2, "scoring_version": "2.1",
                           "conflicts": state["conflicts"], "reference_version": CORPUS_VERSION,
                           "choices": state["choices"], "question": state["question"],
                           "sources": state.get("sources", {}), "budget": profile["budget"],
                           "location": profile["preferred_location"], "marks": profile["marks"]},
    }

def refresh(recommendation):
    """Keep original scores and scope. Do not trust previously stored URLs or claims."""
    if recommendation.get("version") != 2:
        return recommendation
    choices = recommendation.get("choices", [])
    sources = {}
    for choice in choices:
        name = choice["name"]
        if name in SOURCES and choice.get("source") in recommendation.get("sources", {}):
            sources[name] = reviewed_source(name)
    return {**recommendation, "choices": [{**c, "source": c["name"]} for c in choices],
            "sources": sources, "reference_version": CORPUS_VERSION}
