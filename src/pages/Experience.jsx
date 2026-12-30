import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import Reveal from "../components/Reveal";
import { experienceData } from "../data/portfolio";

function Experience() {
  const list = useRef(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 65%", "end 65%"] });

  return (
    <section id="experience" className="section glow-left">
      <div className="wrap">
        <Reveal as="h2">Experience</Reveal>
        <div className="timeline" ref={list}>
          <div className="timeline-line" aria-hidden="true"><motion.i style={{ scaleY: scrollYProgress }} /></div>
          <ol>
            {experienceData.map((job) => (
              <Reveal as="li" key={job.id} className={job.status === "Current" ? "is-current" : undefined}>
                <div className="job-when"><strong>{job.duration}</strong><span>{job.location}</span></div>
                <div className="card">
                  <h3>{job.title}</h3>
                  <p className="job-company">{job.company}</p>
                  <p>{job.description}</p>
                  <details open={job.status === "Current"}>
                    <summary>What I did</summary>
                    <ul>{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                  <ul className="chips">{job.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Experience;
