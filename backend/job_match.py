"""Explainable recognized-skill coverage, not an ATS score or hiring decision."""
import re
from workflow import resume_kind

# Curated from the public resume and candidate-provided project details.
CATALOG = [
    ("React Native", ["react native"],True),("React.js",["react.js","reactjs","react js","react"],True),
    ("Next.js",["next.js","nextjs","next js"],True),("Node.js",["node.js","nodejs","node js","node"],True),
    ("Express.js",["express.js","expressjs","express"],True),("MongoDB",["mongodb","mongo db","mongo"],True),
    ("MERN",["mern","mern stack"],True),("JavaScript",["javascript","es6","js"],True),
    ("TypeScript",["typescript"],True),("HTML",["html","html5"],True),("CSS",["css","css3"],True),
    ("Tailwind CSS",["tailwind","tailwind css"],True),("Redux",["redux","rtk query"],True),
    ("Android",["android"],True),("iOS",["ios"],True),("Expo",["expo"],True),
    ("PostgreSQL",["postgresql","postgres"],True),("MySQL",["mysql"],True),("Firebase",["firebase"],True),
    ("Redis",["redis"],True),("SQL",["sql"],True),
    ("REST APIs",["rest api","rest apis","restful","rest"],True),("WebSockets",["socket.io","websocket","websockets"],True),
    ("AWS",["aws","amazon web services"],True),("Git",["git","github"],True),
    ("Jest",["jest"],True),("Vitest",["vitest"],True),("Playwright",["playwright"],True),("Postman",["postman"],True),
    ("Generative AI integration",["generative ai","genai","gen ai","ai integration"],True),
    ("CI/CD",["ci/cd","cicd","ci cd"],True),("GitHub Actions",["github actions"],True),
    ("Docker",["docker"],True),("Vercel",["vercel"],True),
    ("LLM integration",["llm","llms","large language model","large language models","llm integration"],True),
    ("Python",["python"],True),
    ("FastAPI",["fastapi","fast api"],True),
    ("RAG",["rag","retrieval augmented generation","retrieval-augmented generation","document retrieval"],True),
    ("Prompt engineering",["prompt engineering","prompting"],True),
    ("Embeddings",["embeddings","embedding"],True),
    ("Semantic search",["vector search","semantic search"],True),
    ("Gemini API",["gemini","gemini api"],True),
    ("OpenAI API",["openai","openai api"],True),
    ("Multimodal AI",["multimodal","multimodal ai","multi-modal"],True),
    ("LangGraph",["langgraph","lang graph"],True),
    ("LangChain",["langchain","lang chain"],True),
    ("AI agents",["ai agent","ai agents","agentic","agentic ai"],True),
    ("Tool calling",["tool calling","function calling","tool use"],True),
    ("MCP",["mcp","model context protocol"],True),
    ("Vector databases",["vector database","vector databases","vector db","faiss","qdrant","pinecone"],True),
    ("System design",["system design"],True),
    ("Microservices",["microservices","microservice","micro-services"],True),
    ("Performance optimization",["performance optimization","performance optimisation"],True),
    ("Agile",["agile","scrum"],True),
    ("LLM fine-tuning",["fine tuning","fine-tuning","lora","qlora","llm fine-tuning","llm fine tuning"],False),
    ("pgvector",["pgvector"],False),
    ("Kubernetes",["kubernetes","k8s"],False),
    ("Java",["java"],False),("Go",["golang","go language"],False),("Angular",["angular"],False),
    ("Vue.js",["vue.js","vuejs","vue"],False),("Django",["django"],False),("Flask",["flask"],False),
    ("GraphQL",["graphql"],False),("C#",["c#","dotnet",".net"],False),
    ("Azure",["azure"],False),("GCP",["gcp","google cloud"],False),("ML engineering",["machine learning","ml engineering"],False),
    ("PyTorch",["pytorch"],False),("TensorFlow",["tensorflow"],False)
]
def analyze(text):
    lowered=text.lower()
    # Avoid double-counting React Native as React.js, Tailwind CSS as CSS, and Next.js as JS.
    matches=[]
    occupied=[]
    aliases=sorted([(alias,name,verified) for name,aa,verified in CATALOG for alias in aa],key=lambda x:len(x[0]),reverse=True)
    for alias,name,verified in aliases:
        pattern=r"(?<![a-z0-9])"+re.escape(alias)+r"(?![a-z0-9])"
        for m in re.finditer(pattern,lowered):
            if any(m.start()<e and m.end()>s for s,e in occupied):
                continue
            occupied.append((m.start(),m.end()))
            if not any(x["skill"]==name for x in matches):
                matches.append({"skill":name,"verified":verified,"mention":m.group(0)})
    matched=[x["skill"] for x in matches if x["verified"]]
    gaps=[x["skill"] for x in matches if not x["verified"]]
    total=len(matches)
    score=round(100*len(matched)/total) if total else None
    return {"coverage":score,"matched":matched,"needs_validation":gaps,"recognized_count":total,
            "recommended_resume":resume_kind(text),
            "method":"Coverage of recognized technology mentions against documented skills. This is not an ATS score, eligibility assessment, or indication of seniority. Requirements, experience levels, location, and unrecognized terms require human review."}
