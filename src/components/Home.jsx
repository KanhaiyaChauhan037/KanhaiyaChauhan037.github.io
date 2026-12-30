import React from "react";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import { FiArrowDown, FiDownload, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";
import { skillGroups } from "../data/skills";
import "./Home.css";

const allSkills = skillGroups.flatMap((group) => group.skills);
const pick = (...titles) => titles.map((title) => allSkills.find((skill) => skill.title === title));

const rings = [
  { name: "is-outer", label: "AI skills", skills: pick("LLMs", "LangGraph", "RAG", "Gemini API", "AI Agents", "FastAPI", "FAISS", "MCP") },
  { name: "is-inner", label: "Full stack skills", skills: pick("Python", "React.js", "TypeScript", "Next.js", "Node.js", "MongoDB", "Redux Toolkit", "Firebase") },
];

function Home({ onOpenAI }) {
  const [text] = useTypewriter({
    words: [
      "Generative AI (GenAI)",
      "RAG & Agentic AI Projects",
      "Full Stack Developer",
      "MERN Stack Developer",
      "Next.js & React Native Developer",
    ],
    loop: true,
    typeSpeed: 80,
    delaySpeed: 2000,
    deleteSpeed: 50,
  });

  const handleResumeClick = () => {
    const fileUrl = "/Kanhaiya-Chauhan-Resume.pdf";
    window.open(fileUrl, "_blank");
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = "Kanhaiya_Chauhan_Full_Stack_GenAI_Developer.pdf";
    link.click();
  };

  return (
    <section id="home" className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-hi">Hi, I am</p>
          <h1>Kanhaiya Chauhan</h1>
          <p className="hero-role">{text}<Cursor cursorColor="#ea580c" /></p>
          <p className="hero-text">
            I build AI features that people can rely on, and the web and mobile products around
            them. At CricClubs, I work on turning live cricket scorecards into AI-written match
            summaries. I also built the RAG assistant on this site, and I bring 3+ years of full
            stack experience with Next.js, React Native and Node.js.
          </p>
          <div className="hero-actions">
            <button type="button" className="hero-btn hero-btn-main" onClick={() => onOpenAI("chat")}><HiSparkles aria-hidden />Ask my AI</button>
            <button type="button" className="hero-btn" onClick={handleResumeClick}><FiDownload aria-hidden />Resume</button>
            <a className="hero-btn" href="#projects"><FiArrowDown aria-hidden />View my work</a>
          </div>
          <div className="hero-social">
            <a href="https://www.linkedin.com/in/kanhaiya-chauhan/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
            <a href="https://github.com/KanhaiyaChauhan037" target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href="mailto:kanhaiyagkp037@gmail.com" aria-label="Email"><FiMail /></a>
          </div>
        </div>
        <div className="orbit">
          <div className="orbit-photo"><img src="/Kanhaiya_chauhan.png" alt="Kanhaiya Chauhan" /></div>
          {rings.map((ring) => (
            <ul key={ring.name} className={`orbit-ring ${ring.name}`} aria-label={ring.label}>
              {ring.skills.map(({ title, src, icon: Icon }, index) => (
                <li key={title} style={{ "--turn": `${(index * 360) / ring.skills.length}deg` }}>
                  <span className="orbit-skill">
                    <span className={src ? "orbit-logo is-logo" : "orbit-logo"} aria-hidden="true">{src ? <img src={src} alt="" /> : <Icon />}</span>
                    <b>{title}</b>
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Home;
