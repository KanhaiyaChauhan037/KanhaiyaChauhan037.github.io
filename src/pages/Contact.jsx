import { useEffect, useRef, useState } from "react";
import { FiBriefcase, FiCheck, FiCode, FiCopy, FiDownload, FiGithub, FiLinkedin, FiMail, FiMapPin, FiMessageCircle, FiPhone, FiSend } from "react-icons/fi";
import Reveal from "../components/Reveal";
import { EMAIL, GITHUB, LINKEDIN } from "../data/portfolio";

const FORM_URL = "https://getform.io/f/c279c29c-1f58-4317-a7d1-dac43872b0d1";
const PHONE = "+91 80810 43255";

const reasons = [
  { name: "Job opportunity", icon: FiBriefcase, hint: "Tell me about the role, the team and the tech you use." },
  { name: "Project", icon: FiCode, hint: "What do you want to build, and when do you need it?" },
  { name: "Something else", icon: FiMessageCircle, hint: "What's on your mind?" },
];

const timeInIndia = () => new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

function LocalTime() {
  const [time, setTime] = useState(timeInIndia);
  useEffect(() => {
    const timer = setInterval(() => setTime(timeInIndia()), 10000);
    return () => clearInterval(timer);
  }, []);
  return <span>{time} there now</span>;
}

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" className={copied ? "copy-btn is-done" : "copy-btn"} onClick={copy} aria-label={`Copy ${label}`}>
      {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function ContactForm() {
  const [reason, setReason] = useState(reasons[0]);
  const [status, setStatus] = useState("idle");
  const [sender, setSender] = useState("");
  const done = useRef(null);

  useEffect(() => {
    if (status === "sent") done.current?.focus();
  }, [status]);

  const send = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const response = await fetch(FORM_URL, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`Form service answered ${response.status}`);
      setSender(String(data.get("Name")).trim().split(" ")[0]);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className="contact-done" ref={done} tabIndex={-1} role="status">
        <span><FiSend aria-hidden /></span>
        <h3>Thank you, {sender}!</h3>
        <p>Your message has been sent. I'll reply to the email address you gave.</p>
        <button type="button" className="hero-btn" onClick={() => setStatus("idle")}>Send another message</button>
      </div>
    );
  }

  return (
    <form method="POST" action={FORM_URL} onSubmit={send}>
      <fieldset>
        <legend>What is it about?</legend>
        <div className="reasons">
          {reasons.map((item) => {
            const Icon = item.icon;
            return (
              <label key={item.name}>
                <input type="radio" name="Reason" value={item.name} checked={reason === item} onChange={() => setReason(item)} />
                <Icon aria-hidden />{item.name}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="field-row">
        <div>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="Name" type="text" autoComplete="name" required />
        </div>
        <div>
          <label htmlFor="contact-company">Company <small>(optional)</small></label>
          <input id="contact-company" name="Company" type="text" autoComplete="organization" />
        </div>
      </div>
      <label htmlFor="contact-mail">Email</label>
      <input id="contact-mail" name="Email" type="email" autoComplete="email" required />
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="Message" rows={5} placeholder={reason.hint} required />
      <button type="submit" className="hero-btn hero-btn-main" disabled={status === "sending"}>
        <FiSend aria-hidden />{status === "sending" ? "Sending..." : "Send message"}
      </button>
      {status === "failed" && (
        <p className="form-error" role="alert">
          Your message couldn't be sent. Please try again, or email me at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      )}
    </form>
  );
}

function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <Reveal className="card contact-card">
          <div className="contact-info">
            <img className="contact-photo" src="/Kanhaiya_chauhan.png" alt="" loading="lazy" />
            <h2>Let's build something <em>great</em></h2>
            <p>Hiring for a Generative AI or full stack role, or planning a product? I'd like to hear about it.</p>
            <ul className="contact-list">
              <li>
                <FiMail aria-hidden />
                <a id="contact-email" href={`mailto:${EMAIL}`}><small>Email</small>{EMAIL}</a>
                <CopyButton text={EMAIL} label="email address" />
              </li>
              <li>
                <FiPhone aria-hidden />
                <a id="contact-phone" href={`tel:${PHONE.replaceAll(" ", "")}`}><small>Phone</small>{PHONE}</a>
                <CopyButton text={PHONE} label="phone number" />
              </li>
              <li>
                <FiMapPin aria-hidden />
                <div><small>Location</small>Hyderabad, India</div>
                <LocalTime />
              </li>
            </ul>
            <div className="contact-links">
              <a id="contact-linkedin" href={LINKEDIN} target="_blank" rel="noreferrer"><FiLinkedin aria-hidden />LinkedIn</a>
              <a id="contact-github" href={GITHUB} target="_blank" rel="noreferrer"><FiGithub aria-hidden />GitHub</a>
              <a href="/Kanhaiya-Chauhan-Resume.pdf" download="Kanhaiya_Chauhan_Full_Stack_GenAI_Developer.pdf"><FiDownload aria-hidden />Resume</a>
            </div>
          </div>
          <ContactForm />
        </Reveal>
        <footer>© {new Date().getFullYear()} Kanhaiya Chauhan. Designed and built by me.</footer>
      </div>
    </section>
  );
}

export default Contact;
