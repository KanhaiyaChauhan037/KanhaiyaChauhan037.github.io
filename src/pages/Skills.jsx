import { useState } from "react";
import { FiCloud, FiGrid, FiMonitor, FiServer } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";
import { IoPlanetOutline } from "react-icons/io5";
import Reveal from "../components/Reveal";
import SkillUniverse from "../components/SkillUniverse";
import { skillGroups } from "../data/skills";

const makeArea = (name, icon, ...keys) => {
  const groups = keys.map((key) => skillGroups.find((group) => group.key === key));
  return { name, icon, groups, skills: groups.flatMap((group) => group.skills) };
};

const areas = [
  makeArea("AI engineering", HiSparkles, "genai", "agentic", "rag", "vector"),
  makeArea("Frontend and mobile", FiMonitor, "languages", "frontend", "mobile"),
  makeArea("Backend and data", FiServer, "backend", "databases"),
  makeArea("Cloud and quality", FiCloud, "devops", "testing", "engineering"),
];

const views = [
  { key: "universe", name: "Universe view", icon: IoPlanetOutline },
  { key: "cards", name: "Card view", icon: FiGrid },
];

function UniverseView() {
  const [area, setArea] = useState(areas[0]);

  return (
    <div className="skills-view">
      <div className="filters skills-areas" role="group" aria-label="Skill area">
        {areas.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.name} type="button" aria-pressed={area === item} onClick={() => setArea(item)}>
              <Icon aria-hidden />{item.name}
            </button>
          );
        })}
      </div>
      <SkillUniverse area={area} />
      <dl className="skills-list">
        {areas.flatMap((item) => item.groups.map((group) => (
          <div key={group.key} className={item === area ? "is-active" : undefined}>
            <dt>{group.title}</dt>
            <dd>{group.skills.map((skill) => skill.title).join(", ")}</dd>
          </div>
        )))}
      </dl>
    </div>
  );
}

function CardView() {
  return (
    <div className="skills-grid">
      {skillGroups.map((group, index) => (
        <Reveal key={group.key} className={index < 4 ? "card skill-card is-ai" : "card skill-card"} delay={(index % 4) * 0.06}>
          <h3>{group.title}</h3>
          <ul>
            {group.skills.map(({ title, src, icon: Icon }) => (
              <li key={title}>
                <span className={src ? "skill-icon is-logo" : "skill-icon"} aria-hidden="true">
                  {src ? <img src={src} alt="" loading="lazy" /> : <Icon />}
                </span>
                {title}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}

function Skills() {
  const [view, setView] = useState("universe");

  return (
    <section id="skills" className="section">
      <div className="wrap">
        <div className="skills-head">
          <Reveal as="h2">Skills</Reveal>
          <div className="view-switch" role="group" aria-label="Skills view">
            {views.map(({ key, name, icon: Icon }) => (
              <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
                <Icon aria-hidden />{name}
              </button>
            ))}
          </div>
        </div>
        {view === "universe" ? <UniverseView /> : <CardView />}
      </div>
    </section>
  );
}

export default Skills;
