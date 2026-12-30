import React from "react";
import { Cursor, useTypewriter } from "react-simple-typewriter";
import { FiDownload, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";
import "./Home.css";

const orbitSkills = ["LLMs", "RAG", "LangGraph", "Gemini API", "FAISS", "MCP"];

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
            I build Generative AI features and the products around them. At CricClubs I turn live
            scorecard data into AI-generated match summaries, and I built a RAG assistant with
            FastAPI and LangGraph. Behind that are 3+ years of full stack work with MERN, Next.js and
            React Native.
          </p>
          <div className="hero-actions">
            <button type="button" className="hero-btn hero-btn-main" onClick={() => onOpenAI("chat")}><HiSparkles aria-hidden />Ask my AI</button>
            <button type="button" className="hero-btn" onClick={handleResumeClick}><FiDownload aria-hidden />Resume</button>
          </div>
          <div className="hero-social">
            <a href="https://www.linkedin.com/in/kanhaiya-chauhan/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
            <a href="https://github.com/KanhaiyaChauhan037" target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href="mailto:kanhaiyagkp037@gmail.com" aria-label="Email"><FiMail /></a>
          </div>
        </div>
        <div className="orbit">
          <div className="orbit-photo"><img src="/Kanhaiya_chauhan.png" alt="Kanhaiya Chauhan" /></div>
          <ul className="orbit-ring" aria-label="AI skills">
            {orbitSkills.map((skill, index) => (
              <li key={skill} style={{ "--turn": `${index * 60}deg` }}><span>{skill}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Home;
