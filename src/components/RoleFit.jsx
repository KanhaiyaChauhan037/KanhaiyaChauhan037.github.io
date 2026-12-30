import Reveal from "./Reveal";
import { roleFit } from "../data/portfolio";

function RoleFit() {
  return (
    <section id="role-fit" className="section glow-right">
      <div className="wrap">
        <Reveal as="h2">How I can help your team</Reveal>
        <div className="fit-grid">
          {roleFit.map(({ role, proof }, index) => (
            <Reveal key={role} className="card fit-card" delay={index * 0.08}>
              <h3>{role}</h3>
              <dl>
                {proof.map(([need, evidence]) => (
                  <div key={need}><dt>{need}</dt><dd>{evidence}</dd></div>
                ))}
              </dl>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default RoleFit;
