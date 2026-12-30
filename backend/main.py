import os
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / ".env")

import re
import sqlite3
import smtplib
import ssl
import time
import uuid
from collections import deque
from datetime import datetime, timezone
from email.message import EmailMessage
from threading import Lock
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator

from knowledge import PROFILE, PROVIDER
from workflow import GRAPH, chat
from job_match import analyze

app=FastAPI(title="Kanhaiya Portfolio API",version="1.0.0")
origins=[x.strip() for x in os.getenv("ALLOWED_ORIGINS","http://localhost:3000,http://127.0.0.1:3000,https://kanhaiyachauhan037.github.io").split(",") if x.strip() and x.strip()!="*"]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=False,allow_methods=["GET","POST"],allow_headers=["Content-Type"])

# Single-instance protection, bounded memory; deploy a distributed limiter if scaling.
WINDOW=60
LIMIT=max(1,int(os.getenv("RATE_LIMIT_PER_MINUTE","20")))
HITS={}
HITS_LOCK=Lock()

@app.middleware("http")
async def protect(request:Request,call_next):
    if request.method=="POST":
        try:
            n=int(request.headers.get("content-length","0"))
        except ValueError:
            return JSONResponse({"detail":"Invalid request length."},400)
        if n>32768:
            return JSONResponse({"detail":"Request is too large."},413)
        origin=request.headers.get("origin")
        if origin and origin not in origins:
            return JSONResponse({"detail":"Origin is not allowed."},403)
        client=request.client.host if request.client else "unknown"
        now=time.monotonic()
        with HITS_LOCK:
            for key,hits in list(HITS.items()):
                while hits and now-hits[0]>=WINDOW:
                    hits.popleft()
                if not hits:
                    del HITS[key]
            if client not in HITS and len(HITS)>=4096:
                return JSONResponse({"detail":"Temporarily busy. Try later."},429)
            times=HITS.setdefault(client,deque())
            if len(times)>=LIMIT:
                return JSONResponse({"detail":"Too many requests. Please try again in a minute."},429)
            times.append(now)
    response=await call_next(request)
    response.headers["X-Content-Type-Options"]="nosniff"
    response.headers["Cache-Control"]="no-store"
    return response

class Input(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)

class Message(Input):
    role:Literal["user","assistant"]
    message:str=Field(min_length=1,max_length=2800)

class ChatRequest(Input):
    message:str=Field(min_length=1,max_length=1200)
    history:list[Message]=Field(default_factory=list,max_length=8)
    project_id:str|None=Field(default=None,max_length=40)

class JobRequest(Input):
    description:str=Field(min_length=10,max_length=10000)

class InterviewRequest(Input):
    name:str=Field(min_length=2,max_length=100)
    email:str=Field(min_length=5,max_length=254)
    company:str=Field(min_length=2,max_length=120)
    role:str=Field(min_length=2,max_length=120)
    availability:str=Field(default="",max_length=200)
    message:str=Field(default="",max_length=1600)
    consent:Literal[True]
    website:str=Field(default="",max_length=100)  # empty anti-bot field

    @field_validator("email")
    @classmethod
    def valid_email(cls,v):
        if not re.fullmatch(r"[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+",v):
            raise ValueError("Enter a valid business email.")
        return v

@app.get("/api/health")
def health():
    return {"status":"ok","mode":"gemini_configured" if PROVIDER.configured else "retrieval",
            "workflow":"langgraph" if GRAPH is not None else "deterministic",
            "semantic_requested":os.getenv("SEMANTIC_RETRIEVAL","false").lower()=="true",
            "email_notifications_configured":bool(os.getenv("SMTP_HOST") and os.getenv("OWNER_EMAIL"))}

@app.get("/api/projects")
def list_projects():
    return {"projects":PROFILE["projects"],"note":"Architecture summaries are illustrative, based on public project descriptions; internal designs are not disclosed."}

@app.post("/api/chat")
def ask(body:ChatRequest):
    if body.project_id and body.project_id not in {p["id"] for p in PROFILE["projects"]}:
        raise HTTPException(400,"Unknown project.")
    return chat(body.message,body.history,body.project_id)

@app.post("/api/analyze-job")
def job(body:JobRequest):
    return analyze(body.description)

def db_connect():
    directory=Path(os.getenv("DATA_DIR",str(Path(__file__).parent/"runtime")))
    directory.mkdir(parents=True,exist_ok=True)
    connection=sqlite3.connect(directory/"requests.sqlite3",timeout=5)
    connection.execute("CREATE TABLE IF NOT EXISTS interview_requests (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT, email TEXT, company TEXT, role TEXT, availability TEXT, message TEXT)")
    return connection

def notify_owner(body,ref):
    host=os.getenv("SMTP_HOST")
    owner=os.getenv("OWNER_EMAIL")
    sender=os.getenv("SMTP_FROM") or os.getenv("SMTP_USER")
    if not (host and owner and sender):
        return "not_configured"
    msg=EmailMessage()
    msg["Subject"]="Portfolio interview inquiry "+ref
    msg["From"]=sender
    msg["To"]=owner
    msg["Reply-To"]=body.email
    msg.set_content(f"Interview inquiry (not a booked meeting)\nReference: {ref}\nName: {body.name}\nEmail: {body.email}\nCompany: {body.company}\nRole: {body.role}\nPreferred availability: {body.availability}\nMessage: {body.message}")
    try:
        port=int(os.getenv("SMTP_PORT","587"))
        context=ssl.create_default_context()
        if port==465:
            client=smtplib.SMTP_SSL(host,port,timeout=12,context=context)
        else:
            client=smtplib.SMTP(host,port,timeout=12)
        with client as server:
            if port!=465:
                server.starttls(context=context)
            if os.getenv("SMTP_USER"):
                server.login(os.environ["SMTP_USER"],os.getenv("SMTP_PASSWORD",""))
            server.send_message(msg)
        return "sent"
    except Exception:
        return "failed"

@app.post("/api/interview-request",status_code=201)
def interview(body:InterviewRequest):
    if body.website:
        raise HTTPException(400,"Invalid submission.")
    reference=uuid.uuid4().hex[:12]
    try:
        with db_connect() as db:
            db.execute("INSERT INTO interview_requests VALUES (?,?,?,?,?,?,?,?)",
              (reference,datetime.now(timezone.utc).isoformat(),body.name,body.email,body.company,body.role,body.availability,body.message))
    except sqlite3.Error:
        raise HTTPException(503,"Could not save your request. Please contact Kanhaiya directly.")
    notified=notify_owner(body,reference)
    return {"reference":reference,"status":"received","notification":notified,
      "message":"Your inquiry was recorded and emailed to Kanhaiya. It is not a confirmed meeting." if notified=="sent" else "Your inquiry was recorded, but email notification is not confirmed. Please also contact Kanhaiya directly."}
