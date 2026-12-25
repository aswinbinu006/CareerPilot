"""SDK doubles for isolated provider tests. No real client is constructed."""
from types import SimpleNamespace
from unittest.mock import Mock

import pytest


def completion(text):
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=text))])


@pytest.fixture
def providers(backend_context, monkeypatch):
    import careerpilot_agent_library as agents

    llm = agents.LLMClient()
    groq = Mock()
    groq.chat.completions.create.return_value = completion("{}")
    llm.client = groq
    llm.is_live = True  # Exercise the SDK branch only on this mock-backed instance.

    search = agents.TavilySearchTool()
    tavily = Mock(spec=["search"])
    tavily.search.return_value = {"results": []}
    search.client = tavily
    search.is_live = True
    # The registry constructs a fresh tool for each research branch.
    monkeypatch.setattr(agents, "TavilySearchTool", lambda: search)
    return SimpleNamespace(llm=llm, search=search, create=groq.chat.completions.create,
                           query=tavily.search, completion=completion,
                           pathway=agents.PathwayAgent(llm))
