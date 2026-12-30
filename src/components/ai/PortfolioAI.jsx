import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useColorMode } from "@chakra-ui/react";
import { FiArrowRight, FiCalendar, FiCheck, FiChevronRight, FiDownload, FiExternalLink, FiMessageCircle, FiSend, FiX, FiLayers, FiSearch, FiRefreshCw } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";
import { API_URL, PUBLIC_RESUME, requestAI, resumeFor } from "./api";
import "./PortfolioAI.css";

const tabs = [
  { id: "chat", label: "Ask AI", icon: FiMessageCircle },
  { id: "match", label: "Job fit", icon: FiSearch },
  { id: "projects", label: "Projects", icon: FiLayers },
  { id: "interview", label: "Interview", icon: FiCalendar },
];
const starters = ["What are his technical skills?", "Tell me about his AI experience", "Show me his resume", "What projects has he worked on?"];
const initialMessage = { role: "assistant", message: "Hi, I’m Kanhaiya’s portfolio assistant. Ask about his experience, technical skills, or projects. I can also compare a job description and help you send an interview inquiry.", sources: [], actions: [] };
const blankInquiry = { name: "", email: "", company: "", role: "", availability: "", message: "", consent: false, website: "" };

function ErrorNote({ error }) {
  return error ? <div className="pai-error" role="alert">{error}</div> : null;
}
function ResumeLink({ role, compact = false }) {
  const choice = resumeFor(role);
  return <a className={compact ? "pai-inline-action" : "pai-primary pai-link"} href={choice.url} target="_blank" rel="noopener noreferrer" download>
    <FiDownload aria-hidden /> {choice.exact ? "Download " + role + " resume" : "Download public resume"}
  </a>;
}
function Mode({ mode }) {
  if (!mode) return null;
  return <span className="pai-mode">{mode === "gemini" ? "AI answer · checked against portfolio" : mode === "retrieval_fallback" ? "Source-only fallback · AI unavailable" : "Source-only answer"}</span>;
}
function Chat({ messages, input, setInput, loading, error, send, clear, onAction, context, clearContext }) {
  const end = useRef(null);
  const field = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, loading]);
  return <div className="pai-chat">
    <div className="pai-messages" role="log" aria-label="Conversation" aria-live="polite">
      <div className="pai-chat-top"><span>Professional knowledge base</span><button className="pai-icon-btn" onClick={clear} disabled={loading} title="Clear conversation" aria-label="Clear conversation"><FiRefreshCw /></button></div>
      {context && <div className="pai-context">Project: {context.title}<button onClick={clearContext} className="pai-icon-btn" aria-label="Clear project context"><FiX /></button></div>}
      {messages.map((m,i) => <div key={i} className={"pai-message "+m.role}>
        {m.role === "assistant" && <div className="pai-message-label"><HiSparkles aria-hidden /> Kanhaiya AI</div>}
        <div className="pai-bubble">{m.message}</div>
        {m.sources?.length > 0 && <details className="pai-sources"><summary>{m.sources.length} portfolio source{m.sources.length !== 1 ? "s" : ""}</summary>
          {m.sources.map(s => <div key={s.id}><strong>{s.title}</strong><span>{s.label}</span></div>)}
        </details>}
        {m.actions?.length > 0 && <div className="pai-actions">{m.actions.map((a,idx) => a.type === "resume" ? <ResumeLink key={idx} role={a.value} compact/> : <button key={idx} className="pai-inline-action" onClick={() => onAction(a)}>{a.label}<FiChevronRight aria-hidden/></button>)}</div>}
        <Mode mode={m.mode}/>
      </div>)}
      {loading && <div className="pai-message assistant" role="status"><div className="pai-bubble pai-thinking"><span/><span/><span/> Retrieving portfolio information…</div></div>}
      {messages.length === 1 && <div className="pai-starters">{starters.map(q => <button key={q} onClick={() => send(q)} disabled={loading}>{q}<FiArrowRight aria-hidden/></button>)}</div>}
      <div ref={end}/>
    </div>
    <div className="pai-compose">
      <ErrorNote error={error}/>
      <form onSubmit={e => {e.preventDefault();send(input);field.current?.focus();}}>
        <textarea ref={field} aria-label="Ask a question" placeholder="Ask about experience or projects…" maxLength={1200} rows={1} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(input);}}}/>
        <button className="pai-send" type="submit" disabled={loading || !input.trim()} aria-label="Send question"><FiSend/></button>
      </form>
      <p className="pai-fine">Questions may be processed by the configured AI provider. Avoid confidential data.</p>
    </div>
  </div>;
}
function Match({ description, setDescription, result, setResult, loading, setLoading, error, setError }) {
  async function submit(e) {
    e.preventDefault(); if (loading || description.trim().length<10) return;
    setLoading(true); setError(""); setResult(null);
    try { setResult(await requestAI("/api/analyze-job",{description:description.trim()})); }
    catch (e) {setError(e.message);} finally {setLoading(false);}
  }
  return <div className="pai-scroll pai-form-view">
    <h3>Compare your job description</h3><p className="pai-muted">See documented skills, areas to verify, and a recommended resume category.</p>
    <form onSubmit={submit} className="pai-form">
      <label htmlFor="pai-job">Job description</label>
      <textarea id="pai-job" rows={6} value={description} maxLength={10000} onChange={e=>{setDescription(e.target.value);setResult(null);setError("");}} placeholder="Paste the role and technology requirements here…" required/>
      <div className="pai-count">{description.length.toLocaleString()}/10,000</div>
      <button type="submit" className="pai-primary" disabled={loading||description.trim().length<10}><HiSparkles/>{loading?"Analyzing…":"Analyze job fit"}</button>
      <ErrorNote error={error}/>
    </form>
    {result && <div className="pai-result" aria-live="polite">
      <div className="pai-score-head"><div><span className="pai-muted">Recognized skill coverage</span><strong>{result.coverage===null?"—":result.coverage+"%"}</strong></div><span className="pai-count">{result.matched.length}/{result.recognized_count} skills</span></div>
      {result.coverage!==null && <div className="pai-progress" role="progressbar" aria-label="Recognized skill coverage" aria-valuenow={result.coverage} aria-valuemin={0} aria-valuemax={100}><span style={{width:result.coverage+"%"}}/></div>}
      {result.coverage===null && <p>No catalogued technologies found. Please review the description manually.</p>}
      <h4>Documented skills</h4><div className="pai-tags">{result.matched.length?result.matched.map(s=><span key={s} className="pai-tag matched"><FiCheck/>{s}</span>):<span className="pai-muted">None recognized</span>}</div>
      <h4>Needs validation</h4><div className="pai-tags">{result.needs_validation.length?result.needs_validation.map(s=><span key={s} className="pai-tag gap">{s}</span>):<span className="pai-muted">No gaps found among recognized mentions</span>}</div>
      <div className="pai-resume"><span className="pai-muted">Recommended resume category</span><strong>{result.recommended_resume}</strong><ResumeLink role={result.recommended_resume}/><span className="pai-fine">{resumeFor(result.recommended_resume).exact?"Role-specific resume available.":"Using his Full Stack + GenAI resume. Request a role-specific version if needed."}</span></div>
      <p className="pai-fine">{result.method}</p>
    </div>}
  </div>;
}
function Projects({ projects, loading, error, load, selected, setSelected, askProject }) {
  if (loading) return <div className="pai-scroll" role="status">Loading project information…</div>;
  return <div className="pai-scroll pai-form-view">
    <h3>Explore project work</h3><p className="pai-muted">Project descriptions, contributions and high-level technology flows.</p>
    <ErrorNote error={error}/>{error && <button className="pai-secondary" onClick={load}>Try again</button>}
    {projects.map(p => <article className={"pai-project"+(selected===p.id?" expanded":"")} key={p.id}>
      <button className="pai-project-head" aria-expanded={selected===p.id} onClick={()=>setSelected(selected===p.id?null:p.id)}>
        <div className="pai-project-icon">{p.category==="Generative AI"?<HiSparkles/>:<FiLayers/>}</div><div><strong>{p.title}</strong><span>{p.category}</span></div><FiChevronRight className="pai-project-arrow"/>
      </button>
      <p>{p.description}</p><div className="pai-tags">{p.stack.map(s=><span key={s} className="pai-tag">{s}</span>)}</div>
      {selected===p.id && <div className="pai-project-detail"><h4>Contribution</h4><p>{p.contribution}</p><h4>Illustrative application flow</h4><div className="pai-architecture">{p.architecture.map((s,i)=><React.Fragment key={s}>{i>0&&<span className="pai-flow-arrow">↓</span>}<span className="pai-flow-node">{s}</span></React.Fragment>)}</div><p className="pai-fine">High-level illustration; exact internal architecture is not documented.</p>
        <button className="pai-primary" onClick={()=>askProject(p)}><HiSparkles/>Ask about this project</button>
        {p.link && <a className="pai-secondary pai-link" href={p.link} target="_blank" rel="noopener noreferrer">Open project <FiExternalLink/></a>}
      </div>}
    </article>)}
  </div>;
}
function Interview({ inquiry, setInquiry, result, setResult, busy, setBusy, error, setError }) {
  const change=(key,value)=>setInquiry(old=>({...old,[key]:value}));
  async function submit(e) {
    e.preventDefault(); if(busy||!inquiry.consent) return;
    setBusy(true);setError("");setResult(null);
    try {setResult(await requestAI("/api/interview-request",inquiry));setInquiry({...blankInquiry});}
    catch (e) {setError(e.message);} finally {setBusy(false);}
  }
  return <div className="pai-scroll pai-form-view">
    <h3>Request an interview</h3><p className="pai-muted">Send an inquiry to Kanhaiya. A meeting is confirmed only when he responds.</p>
    {result?<div className="pai-result" role="status"><h4><FiCheck/> Request recorded</h4><p>{result.message}</p><p className="pai-count">Reference: {result.reference}</p><button className="pai-secondary" onClick={()=>setResult(null)}>New request</button></div>:
    <form className="pai-form" onSubmit={submit}>
      {[["name","Your name","text",100],["email","Work email","email",254],["company","Company","text",120],["role","Role / position","text",120],["availability","Preferred date / time zone (optional)","text",200]].map(([key,label,type,max])=><label key={key}>{label}<input type={type} required={key!=="availability"} maxLength={max} value={inquiry[key]} onChange={e=>change(key,e.target.value)}/></label>)}
      <label>Additional details (optional)<textarea rows={3} maxLength={1600} value={inquiry.message} onChange={e=>change("message",e.target.value)}/></label>
      <label className="pai-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={inquiry.website} onChange={e=>change("website",e.target.value)}/></label>
      <label className="pai-checkbox"><input type="checkbox" checked={inquiry.consent} onChange={e=>change("consent",e.target.checked)} required/><span>I agree to share these details with Kanhaiya to respond to this inquiry.</span></label>
      <button type="submit" className="pai-primary" disabled={busy||!inquiry.consent}><FiCalendar/>{busy?"Submitting…":"Submit interview request"}</button>
      <ErrorNote error={error}/>
    </form>}
    <a className="pai-secondary pai-link" href="mailto:kanhaiyagkp037@gmail.com?subject=Interview%20inquiry">Contact by email <FiExternalLink/></a>
  </div>;
}

export default function PortfolioAI({ open, tab, onTab, onOpen, onClose, project, clearProject }) {
  const {colorMode}=useColorMode();
  const [health,setHealth]=useState(null);
  const [healthError,setHealthError]=useState("");
  const [messages,setMessages]=useState([initialMessage]);
  const [input,setInput]=useState("");
  const [chatLoading,setChatLoading]=useState(false);
  const chatInFlight=useRef(false);
  const [chatError,setChatError]=useState("");
  const [description,setDescription]=useState("");
  const [matchResult,setMatchResult]=useState(null);
  const [matchLoading,setMatchLoading]=useState(false);
  const [matchError,setMatchError]=useState("");
  const [projects,setProjects]=useState([]);
  const [projectLoading,setProjectLoading]=useState(false);
  const [projectError,setProjectError]=useState("");
  const [selected,setSelected]=useState(null);
  const [context,setContext]=useState(null);
  const [inquiry,setInquiry]=useState(blankInquiry);
  const [interviewResult,setInterviewResult]=useState(null);
  const [interviewBusy,setInterviewBusy]=useState(false);
  const [interviewError,setInterviewError]=useState("");
  const closeRef=useRef(null);
  const previousFocus=useRef(null);
  const projectsLoaded=useRef(false);
  const projectLoadInFlight=useRef(false);
  const panelRef=useRef(null);

  useEffect(()=>{
    if(!open)return;
    previousFocus.current=document.activeElement;
    closeRef.current?.focus();
    const key=e=>{
      if(e.key==="Escape"){e.preventDefault();onClose();}
      if(e.key==="Tab"&&window.matchMedia("(max-width: 600px)").matches&&panelRef.current){
        const focusables=Array.from(panelRef.current.querySelectorAll("button:not([disabled]),a[href],textarea:not([disabled]),input:not([disabled])")).filter(el=>el.getClientRects().length>0);
        const first=focusables[0],last=focusables[focusables.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
    document.addEventListener("keydown",key);
    const media=window.matchMedia("(max-width: 600px)");
    const bodyOverflow=document.body.style.overflow;
    const lock=()=>{document.body.style.overflow=media.matches?"hidden":bodyOverflow;};
    lock();media.addEventListener?.("change",lock);
    return ()=>{document.removeEventListener("keydown",key);media.removeEventListener?.("change",lock);document.body.style.overflow=bodyOverflow;previousFocus.current?.focus();};
  },[open,onClose]);
  useEffect(()=>{
    if(!open)return;
    let active=true;
    setHealthError("");
    requestAI("/api/health").then(r=>{if(active)setHealth(r);}).catch(e=>{if(active){setHealth(null);setHealthError(e.message);}});
    return ()=>{active=false;};
  },[open]);
  async function loadProjects(){
    if(projectLoadInFlight.current)return;
    projectLoadInFlight.current=true;setProjectLoading(true);setProjectError("");
    try{const r=await requestAI("/api/projects");setProjects(r.projects);projectsLoaded.current=true;}
    catch(e){setProjectError(e.message);}finally{projectLoadInFlight.current=false;setProjectLoading(false);}
  }
  useEffect(()=>{
    if(open&&tab==="projects"&&!projectsLoaded.current)loadProjects();
  },[open,tab]);
  useEffect(()=>{
    if(project){setSelected(project.id);setContext(project);}
  },[project]);
  const changeTab=t=>onTab(t);
  async function send(raw,projectContext=context){
    const text=raw.trim();
    if(!text||chatInFlight.current)return;
    chatInFlight.current=true;setChatLoading(true);setChatError("");setInput("");
    const history=messages.slice(1).slice(-8).map(m=>({role:m.role,message:m.message.slice(0,2800)}));
    setMessages(old=>[...old,{role:"user",message:text}]);
    try{
      const r=await requestAI("/api/chat",{message:text,history,...(projectContext?{project_id:projectContext.id}:{})});
      setMessages(old=>[...old,{role:"assistant",message:r.answer,sources:r.sources,actions:r.actions,mode:r.mode}]);
    }catch(e){setChatError(e.message);setInput(text);}
    finally{chatInFlight.current=false;setChatLoading(false);}
  }
  function onAction(a){
    if(a.type==="contact"){onClose();window.location.hash="contact";}
    else if(["projects","match","interview"].includes(a.type)){changeTab(a.type);}
  }
  function askProject(p){
    setContext(p);changeTab("chat");send("Explain "+p.title+"'s architecture and Kanhaiya's contribution.",p);
  }
  return createPortal(<div className={"pai-root "+(colorMode==="dark"?"pai-dark":"pai-light")}>
    {!open && <button className="pai-launcher" onClick={()=>onOpen("chat")} aria-label="Open Kanhaiya AI assistant"><HiSparkles/><span>Ask my AI</span><span className="pai-launcher-dot"/></button>}
    {open && <section className="pai-panel" role="dialog" aria-label="Kanhaiya AI assistant" aria-modal={typeof window!=="undefined"&&window.innerWidth<=600} ref={panelRef}>
      <header className="pai-header"><div className="pai-avatar"><HiSparkles/></div><div className="pai-title"><strong>Kanhaiya AI</strong><span><i className={health?"online":""}/>{health?health.mode==="gemini_configured"?"AI configured":"Source-only mode":API_URL?"Connecting / offline":"Backend not configured"}</span></div>
        <button ref={closeRef} className="pai-close" onClick={onClose} aria-label="Close AI assistant"><FiX/></button>
      </header>
      <div className="pai-tabs" role="tablist" aria-label="AI tools">{tabs.map(t=><button key={t.id} id={"pai-tab-"+t.id} role="tab" aria-selected={tab===t.id} aria-controls={"pai-panel-"+t.id} className={tab===t.id?"active":""} onClick={()=>changeTab(t.id)}><t.icon aria-hidden/>{t.label}</button>)}</div>
      {healthError && <div className="pai-offline"><span>{healthError}</span><a href={PUBLIC_RESUME} target="_blank" rel="noopener noreferrer">Resume</a></div>}
      <div className="pai-content" role="tabpanel" id={"pai-panel-"+tab} aria-labelledby={"pai-tab-"+tab}>
        {tab==="chat"&&<Chat messages={messages} input={input} setInput={setInput} loading={chatLoading} error={chatError} send={send} clear={()=>{setMessages([initialMessage]);setInput("");setChatError("");setContext(null);clearProject();}} onAction={onAction} context={context} clearContext={()=>{setContext(null);clearProject();}}/>}
        {tab==="match"&&<Match description={description} setDescription={setDescription} result={matchResult} setResult={setMatchResult} loading={matchLoading} setLoading={setMatchLoading} error={matchError} setError={setMatchError}/>}
        {tab==="projects"&&<Projects projects={projects} loading={projectLoading} error={projectError} load={loadProjects} selected={selected} setSelected={setSelected} askProject={askProject}/>}
        {tab==="interview"&&<Interview inquiry={inquiry} setInquiry={setInquiry} result={interviewResult} setResult={setInterviewResult} busy={interviewBusy} setBusy={setInterviewBusy} error={interviewError} setError={setInterviewError}/>}
      </div>
      <footer className="pai-footer"><span><HiSparkles/> Portfolio assistant</span><a href={PUBLIC_RESUME} target="_blank" rel="noopener noreferrer">Resume <FiDownload/></a></footer>
    </section>}
  </div>,document.body);
}
