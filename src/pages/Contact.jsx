import { FiGithub, FiLinkedin, FiMail, FiMapPin, FiPhone, FiSend } from "react-icons/fi";
import Reveal from "../components/Reveal";
import { EMAIL, GITHUB, LINKEDIN } from "../data/portfolio";

function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <Reveal className="card contact-card">
          <div>
            <h2>Let's work together</h2>
            <p>Hiring for an AI or full stack role, or planning a product? Send me a message.</p>
            <ul className="contact-list">
              <li><FiMail aria-hidden /><a id="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              <li><FiPhone aria-hidden /><a id="contact-phone" href="tel:+918081043255">+91 80810 43255</a></li>
              <li><FiMapPin aria-hidden />Hyderabad, India</li>
            </ul>
            <div className="hero-social">
              <a id="contact-linkedin" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
              <a id="contact-github" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            </div>
          </div>
          <form method="POST" action="https://getform.io/f/c279c29c-1f58-4317-a7d1-dac43872b0d1">
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" name="Name" type="text" autoComplete="name" required />
            <label htmlFor="contact-mail">Email</label>
            <input id="contact-mail" name="Email" type="email" autoComplete="email" required />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="Message" rows={5} required />
            <button type="submit" className="hero-btn hero-btn-main"><FiSend aria-hidden />Send message</button>
          </form>
        </Reveal>
        <footer>© {new Date().getFullYear()} Kanhaiya Chauhan. Designed and built by me.</footer>
      </div>
    </section>
  );
}

export default Contact;
