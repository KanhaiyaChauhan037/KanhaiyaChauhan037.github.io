import { Fragment, useState } from "react";
import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";
import Reveal from "../components/Reveal";
import { caseStudy, projectsData } from "../data/portfolio";

const aiProjects = projectsData.filter((project) => project.category === "Generative AI");
const otherProjects = projectsData.filter((project) => project.category !== "Generative AI");
const filters = ["All", "Full Stack", "Frontend"];

function meta(project) {
  const team = project.teamSize === 1 ? "Solo project" : project.teamSize ? `Team of ${project.teamSize}` : project.organization || "Professional work";
  return [team, project.duration].filter(Boolean).join(", ");
}

function Actions({ project, onOpenAI }) {
  return (
    <div className="project-actions">
      {project.demoTab && (
        <button type="button" className="is-main" onClick={() => onOpenAI(project.demoTab)}><HiSparkles aria-hidden />Try live demo</button>
      )}
      {project.link && (
        <a className="is-main" href={project.link} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`}>Live demo<FiArrowUpRight aria-hidden /></a>
      )}
      {project.github && (
        <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} source code`}><FiGithub aria-hidden />Code</a>
      )}
      <button type="button" aria-label={`Ask AI about ${project.title}`} onClick={() => onOpenAI("projects", { id: project.aiId, title: project.title })}>Ask AI</button>
    </div>
  );
}

function Projects({ onOpenAI }) {
  const [filter, setFilter] = useState("All");
  const shown = otherProjects.filter((project) => filter === "All" || project.category === filter);

  return (
    <section id="projects" className="section glow-right">
      <div className="wrap">
        <Reveal as="h2">Projects</Reveal>
        <div className="ai-projects">
          {aiProjects.map((project) => (
            <Reveal as="article" key={project.id} className="card ai-project">
              <div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="chips">{project.techStack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
              </div>
              <div className="flow" role="img" aria-label={`How it works: ${project.flow.join(", then ")}`}>
                {project.flow.map((step, index) => (
                  <Fragment key={step}>{index > 0 && <i />}<span>{step}</span></Fragment>
                ))}
              </div>
              <Actions project={project} onOpenAI={onOpenAI} />
            </Reveal>
          ))}
        </div>

        <Reveal className="card case">
          <div>
            <h3>{caseStudy.title}</h3>
            <p>{caseStudy.problem}</p>
          </div>
          <dl>
            {caseStudy.decisions.map(([title, detail]) => (
              <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </Reveal>

        <div className="projects-bar">
          <h3>Web and mobile</h3>
          <div className="filters" role="group" aria-label="Filter projects">
            {filters.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
            ))}
          </div>
        </div>
        <div className="projects-grid">
          {shown.map((project, index) => (
            <Reveal as="article" key={project.id} className="card project" delay={(index % 3) * 0.07}>
              <div className="project-shot">
                {project.image ? <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" /> : <span aria-hidden="true">{project.highlights.join(" + ")}</span>}
              </div>
              <div className="project-body">
                <h3>{project.title}</h3>
                <p className="project-meta">{meta(project)}</p>
                <p>{project.description}</p>
                <details>
                  <summary>Key features</summary>
                  <ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                </details>
                <ul className="chips">{project.techStack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                <Actions project={project} onOpenAI={onOpenAI} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
