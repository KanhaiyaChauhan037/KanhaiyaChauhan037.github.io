import { FaBrain, FaDatabase, FaProjectDiagram, FaSitemap } from "react-icons/fa";
import {
  FiActivity,
  FiFileText,
  FiGitMerge,
  FiImage,
  FiLayers,
  FiRefreshCw,
  FiSearch,
  FiTool,
  FiZap,
} from "react-icons/fi";
import { TbApi, TbFileSearch, TbGauge, TbPlugConnected, TbPrompt, TbRobot, TbVector } from "react-icons/tb";

import aws from "../Images/logos/aws.svg";
import gemini from "../Images/logos/gemini.svg";
import langchain from "../Images/logos/langchain.svg";
import langgraph from "../Images/logos/langgraph.svg";
import mcp from "../Images/logos/mcp.svg";
import openai from "../Images/logos/openai.svg";
import pinecone from "../Images/logos/pinecone.png";
import qdrant from "../Images/logos/qdrant.svg";

const devicon = (name, variant = "original") =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-${variant}.svg`;

const logo = (title, name, variant) => ({ title, src: devicon(name, variant) });

const image = (title, src) => ({ title, src });

const glyph = (title, icon) => ({ title, icon });

const skillCategories = [
  {
    key: "languages",
    title: "Programming Languages",
    skills: [
      logo("JavaScript", "javascript"),
      logo("TypeScript", "typescript"),
      logo("Python", "python"),
    ],
  },
  {
    key: "frontend",
    title: "Frontend",
    skills: [
      logo("React.js", "react"),
      logo("Next.js", "nextjs"),
      logo("HTML5", "html5"),
      logo("CSS3", "css3"),
      logo("Tailwind CSS", "tailwindcss"),
      logo("Redux Toolkit", "redux"),
    ],
  },
  {
    key: "mobile",
    title: "Mobile Development",
    skills: [
      logo("React Native", "react"),
      logo("Android", "android"),
      logo("iOS", "apple"),
      logo("Expo", "expo"),
    ],
  },
  {
    key: "backend",
    title: "Backend",
    skills: [
      logo("Node.js", "nodejs"),
      logo("Express.js", "express"),
      logo("FastAPI", "fastapi"),
      glyph("REST APIs", TbApi),
      glyph("WebSockets", FiActivity),
      logo("Socket.io", "socketio"),
    ],
  },
  {
    key: "genai",
    title: "Generative AI",
    skills: [
      glyph("LLMs", FaBrain),
      glyph("LLM Integration", TbPlugConnected),
      glyph("Prompt Engineering", TbPrompt),
      image("Gemini API", gemini),
      image("OpenAI API", openai),
      glyph("Multimodal AI", FiImage),
      glyph("AI Match Summaries", FiFileText),
    ],
  },
  {
    key: "agentic",
    title: "Agentic AI",
    skills: [
      image("LangChain", langchain),
      image("LangGraph", langgraph),
      glyph("AI Agents", TbRobot),
      glyph("Tool Calling", FiTool),
      image("MCP", mcp),
    ],
  },
  {
    key: "rag",
    title: "RAG",
    skills: [
      glyph("RAG", FiLayers),
      glyph("Embeddings", TbVector),
      glyph("Semantic Search", FiSearch),
      glyph("Document Retrieval", TbFileSearch),
    ],
  },
  {
    key: "databases",
    title: "Databases",
    skills: [
      logo("MongoDB", "mongodb"),
      logo("PostgreSQL", "postgresql"),
      logo("MySQL", "mysql"),
      logo("Firebase", "firebase"),
      logo("Redis", "redis"),
    ],
  },
  {
    key: "vector",
    title: "Vector Databases & Search",
    skills: [
      glyph("FAISS", FaDatabase),
      image("Qdrant", qdrant),
      image("Pinecone", pinecone),
      glyph("Vector Search", FiZap),
    ],
  },
  {
    key: "devops",
    title: "Cloud & DevOps",
    skills: [
      image("AWS", aws),
      logo("Docker", "docker"),
      logo("GitHub Actions", "githubactions"),
      glyph("CI/CD", FiGitMerge),
      logo("Vercel", "vercel"),
    ],
  },
  {
    key: "testing",
    title: "Testing",
    skills: [
      logo("Jest", "jest", "plain"),
      logo("Vitest", "vitest"),
      logo("Playwright", "playwright"),
      logo("Postman", "postman"),
    ],
  },
  {
    key: "engineering",
    title: "Software Engineering",
    skills: [
      glyph("System Design", FaProjectDiagram),
      glyph("Microservices", FaSitemap),
      glyph("Performance Optimization", TbGauge),
      glyph("Agile", FiRefreshCw),
      logo("Git", "git"),
      logo("GitHub", "github"),
    ],
  },
];

const order = ["genai", "agentic", "rag", "vector", "languages", "backend", "databases", "frontend", "mobile", "devops", "testing", "engineering"];
export const skillGroups = order.map((key) => skillCategories.find((group) => group.key === key));
