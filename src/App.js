import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Header from "./components/Navbar";
import Hero from "./components/Home";
import About from "./components/About";
import RoleFit from "./components/RoleFit";
import Skills from "./pages/Skills";
import Experience from "./pages/Experience";
import Projects from "./pages/Projects";
import Github from "./components/Github";
import Contact from "./pages/Contact";
import NeuralBackground from "./components/NeuralBackground";
import CursorPointer from "./components/CursorPointer";
import PortfolioAI from "./components/ai/PortfolioAI";

// Moves the soft light inside a card to wherever the mouse is.
function useCardSpotlight() {
  useEffect(() => {
    const onMove = (event) => {
      const card = event.target.closest?.(".card");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
}

function App() {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantTab, setAssistantTab] = useState("chat");
  const [assistantProject, setAssistantProject] = useState(null);
  const openAssistant = useCallback((tab = "chat", project = null) => {
    setAssistantTab(tab);
    setAssistantProject(project);
    setAssistantOpen(true);
  }, []);
  const closeAssistant = useCallback(() => setAssistantOpen(false), []);
  const clearProject = useCallback(() => setAssistantProject(null), []);
  useCardSpotlight();

  return (
    <MotionConfig reducedMotion="user">
      <NeuralBackground />
      <CursorPointer />
      <Header />
      <main>
        <Hero onOpenAI={openAssistant} />
        <About />
        <RoleFit />
        <Skills />
        <Experience />
        <Projects onOpenAI={openAssistant} />
        <Github />
        <Contact />
      </main>
      <PortfolioAI open={assistantOpen} tab={assistantTab} onTab={setAssistantTab} onOpen={openAssistant} onClose={closeAssistant} project={assistantProject} clearProject={clearProject} />
    </MotionConfig>
  );
}

export default App;
