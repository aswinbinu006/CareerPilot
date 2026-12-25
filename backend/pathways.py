"""Bounded, read-only retrieval over reviewed public information. No student data enters MCP."""
import asyncio
from datetime import date
import json
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from mcp.client import Client
from mcp.server import MCPServer

from guidance import rank

REVIEWED = date(2026, 12, 25)
SOURCES = {
    "university": ("NTA · CUET UG", "https://cuet.nta.nic.in/",
                   "Participating universities use CUET UG scores for undergraduate admissions. Check your exact course and subject combination."),
    "engineering": ("NTA · Engineering", "https://www.nta.ac.in/Engineeringexam",
                    "JEE Main is an engineering admission route for participating NITs and IIITs. Other degree routes can have different requirements."),
    "medical": ("NTA · NEET UG 2026 introduction", "https://neet.nta.nic.in/about-department/introduction/",
                "The 2026 NTA introduction describes NEET UG for undergraduate medical admission. Check the bulletin for your year."),
    "law": ("Consortium of NLUs · CLAT 2027", "https://consortiumofnlus.ac.in/clat-2027/index.html",
            "CLAT covers undergraduate law admission at participating National Law Universities."),
    "accounting": ("ICAI · Foundation Paper 1", "https://www.icai.org/post/sm-foundation-p1-may2026",
                   "ICAI Foundation accounting material includes journal entries. Try that unit to test your interest."),
}
server = MCPServer("CareerPilot public references")


@server.tool()
def reference(topic: str) -> dict:
    """Return a reviewed reference for a known pathway topic."""
    label, url, fact = SOURCES[topic]
    age = (date.today() - REVIEWED).days
    return {"label": label, "url": url, "reviewed": REVIEWED.isoformat(),
            "fact": fact if 0 <= age <= 90 else "Review overdue. Open the official page for current information."}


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
            if result["url"] != SOURCES[topic][1]:
                raise ValueError("Unknown source")
            return topic, result
        return dict(await asyncio.gather(*(lookup(topic) for topic in sorted(topics))))


QUESTIONS = {
    "budget_period": "Is your budget for one year or for the full programme?",
    "goal_priority": "Would you prefer designing interfaces or writing the code behind them?",
    "patient_contact": "Do you want direct patient care or primarily laboratory work?",
    "interests": "What activity would you choose for a weekend project, and what would you like to make or solve?",
}


class Plan(TypedDict, total=False):
    profile: dict
    choices: list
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
    question = QUESTIONS.get(state["clarify"], "")
    lines = ["# Career exploration", "Points reflect matches to your own words, not an admission probability.",
             "Goal +4, interest +3, favourite subject +2. Each field counts once per option."]
    if question:
        lines.append(question)
    for item in state["choices"]:
        why = " + ".join(f"{r['field'].replace('_', ' ')} ({r['term']}) {r['points']}" for r in item["reasons"])
        lines.extend(["## " + item["name"], f"{why} = {item['points']}/9", item["exercise"]])
        source = state.get("sources", {}).get(item["source"])
        if source:
            lines.extend([source["fact"], source["url"]])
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
    return {
        "profile": profile, "report": state["report"],
        "recommendation": {"recommended_degree": title, "version": 2,
                           "choices": state["choices"], "question": state["question"],
                           "sources": state.get("sources", {}), "budget": profile["budget"],
                           "location": profile["preferred_location"], "marks": profile["marks"]},
    }
