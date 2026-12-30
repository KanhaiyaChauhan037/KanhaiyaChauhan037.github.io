import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import Reveal from "./Reveal";
import { education } from "../data/portfolio";

const stats = [
  [3, "years of experience"],
  [35, "client homepages"],
  [55, "mobile apps"],
];

function CountUp({ to }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const calm = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!seen || calm) return undefined;
    const run = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: (next) => setValue(Math.round(next)) });
    return () => run.stop();
  }, [seen, calm, to]);
  return <strong ref={ref}>{calm ? to : value}+</strong>;
}

function About() {
  return (
    <section id="about" className="section glow-left">
      <div className="wrap">
        <Reveal as="h2">About me</Reveal>
        <div className="about-grid">
          <Reveal className="card about-intro">
            <p className="about-lead">
              I build web and mobile products, and the <em>Generative AI</em> features inside them.
            </p>
            <p>
              I'm based in Hyderabad, India, and work as a Software Developer at CricClubs India Pvt
              Ltd, where I build customized client homepages and mobile applications, and develop
              AI-generated cricket match summaries from live scorecard data.
            </p>
            <p>
              I specialize in MERN, Next.js and React Native, build REST APIs, and have integrated
              services such as Agora and Firebase. I also have hands-on project exposure to RAG and
              agentic AI with FastAPI, the Gemini API, LangGraph and FAISS.
            </p>
          </Reveal>
          <Reveal className="about-stats" delay={0.1}>
            {stats.map(([value, label]) => (
              <div key={label} className="card"><CountUp to={value} /><span>{label}</span></div>
            ))}
          </Reveal>
          <Reveal className="card about-edu" delay={0.15}>
            <h3>Education</h3>
            <ul>
              {education.map((item) => (
                <li key={item.title}><strong>{item.title}</strong><span>{item.place}</span><span>{item.period}</span></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default About;
