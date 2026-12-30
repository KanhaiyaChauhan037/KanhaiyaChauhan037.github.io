"""Intent routing + retrieval + answer. Uses LangGraph when installed, same nodes offline."""
import re
from typing import TypedDict
from knowledge import DOCS, PROVIDER, PROFILE, retrieve

def resume_kind(text):
    t=text.lower()
    if re.search(r"\b(ai|genai|llm|rag|generative|agentic)\b",t):
        return "Full Stack + GenAI"
    if re.search(r"react[ -]?native|mobile|android|ios",t):
        return "React Native"
    return "Full Stack MERN"

def classify(question):
    q=question.lower()
    if re.search(r"\b(resume|cv)\b",q):
        return "resume"
    if re.search(r"\b(schedule|book|arrange|request)\b.*\binterview\b|\binterview\b.*\b(schedule|book|arrange|request)\b",q):
        return "interview"
    if re.search(r"\b(salary|ctc|notice period|joining|compensation|relocat\w*|availability)\b",q):
        return "availability"
    if re.search(r"^(hi|hello|hey|namaste)[!. ]*$",q.strip()):
        return "greeting"
    return "knowledge"

def source(doc):
    return {"id":doc["id"],"title":doc["title"],"label":doc["source"]}

def action(kind, label, value=None):
    return {"type":kind,"label":label,"value":value}

def respond(text,docs=None,actions=None,mode="retrieval"):
    return {"answer":text,"sources":[source(d) for d in docs or []],"actions":actions or [],"mode":mode}
    
class State(TypedDict,total=False):
    question: str
    history: list
    project_id: str | None
    intent: str
    docs: list
    result: dict

def route(state):
    return {"intent":classify(state["question"])}

def lookup(state):
    query=state["question"]
    project=None
    if state.get("project_id"):
        project=next((p for p in PROFILE["projects"] if p["id"]==state["project_id"]),None)
        if project:
            query=project["title"]+" "+query
    # Recent context only helps short follow-up questions; never trust client-provided assistant text.
    if len(query.split())<7:
        user_queries=[m.message for m in state["history"] if m.role=="user"]
        if user_queries:
            query+=" "+user_queries[-1]
    docs=retrieve(query)
    if project:
        pinned=next((d for d in DOCS if d["id"]==project["id"]),None)
        if pinned:
            others={p["id"] for p in PROFILE["projects"]}|{"projects"}
            docs=[pinned]+[d for d in docs if d["id"] not in others]
    return {"docs":docs}

def answer(state):
    intent=state["intent"]
    q=state["question"]
    if intent=="greeting":
        result=respond("Hello! I can answer questions about Kanhaiya's professional background, Generative AI projects, skills and experience.",actions=[action("projects","Explore projects"),action("match","Analyze a job description")])
    elif intent=="resume":
        rdoc=next(d for d in DOCS if d["id"]=="resume")
        kind=resume_kind(q+" "+" ".join(m.message for m in state["history"] if m.role=="user"))
        if kind=="Full Stack + GenAI":
            result=respond("You can download Kanhaiya's Full Stack + GenAI resume.",[rdoc],[action("resume","Download portfolio resume",kind)])
        else:
            result=respond(f"The recommended profile is {kind}. You can download his Full Stack + GenAI resume, or request a role-specific version directly from Kanhaiya.",[rdoc],[action("resume","Download portfolio resume",kind),action("interview","Request role-specific resume")])
    elif intent=="interview":
        result=respond("You can submit an interview inquiry using the request form. Kanhaiya must confirm the time; this assistant cannot book an interview automatically.",actions=[action("interview","Open interview request")])
    elif intent=="availability":
        doc=next(d for d in DOCS if d["id"]=="availability")
        result=respond(doc["text"],[doc],[action("contact","Contact Kanhaiya")])
    else:
        docs=state.get("docs",[])
        if not docs:
            result=respond("I couldn't find verified information about that in Kanhaiya's portfolio. Please contact him directly for details.",actions=[action("contact","Contact Kanhaiya")])
        else:
            fallback="\n\n".join(d["text"] for d in docs[:2])
            mode="retrieval"
            text=fallback
            if PROVIDER.configured:
                try:
                    text=PROVIDER.generate(q,docs,state["history"]);mode="gemini"
                except Exception:
                    mode="retrieval_fallback"
            result=respond(text,docs if mode=="gemini" else docs[:2],mode=mode)
    return {"result":result}

def make_graph():
    try:
        from langgraph.graph import StateGraph, START, END
    except ImportError:
        return None
    graph=StateGraph(State)
    graph.add_node("route",route)
    graph.add_node("retrieve",lookup)
    graph.add_node("answer",answer)
    graph.add_edge(START,"route")
    graph.add_conditional_edges("route",lambda state:"retrieve" if state["intent"]=="knowledge" else "answer",{"retrieve":"retrieve","answer":"answer"})
    graph.add_edge("retrieve","answer")
    graph.add_edge("answer",END)
    return graph.compile()

GRAPH=make_graph()

def chat(question,history,project_id=None):
    state={"question":question,"history":history,"project_id":project_id}
    if GRAPH is not None:
        return GRAPH.invoke(state)["result"]
    state.update(route(state))
    if state["intent"]=="knowledge":
        state.update(lookup(state))
    return answer(state)["result"]
