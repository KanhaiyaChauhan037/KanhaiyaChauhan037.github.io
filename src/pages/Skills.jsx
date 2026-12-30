import Reveal from "../components/Reveal";
import { skillGroups } from "../data/skills";

function Skills() {
  return (
    <section id="skills" className="section glow-right">
      <div className="wrap">
        <Reveal as="h2">Skills</Reveal>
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
      </div>
    </section>
  );
}

export default Skills;
