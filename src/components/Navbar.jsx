import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { RESUME } from "../data/portfolio";

const links = ["Home", "About", "Skills", "Experience", "Projects", "Contact"];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((label) => {
      const section = document.getElementById(label.toLowerCase());
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && setOpen(false);
    const media = window.matchMedia("(min-width: 961px)");
    const onChange = (event) => event.matches && setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onChange);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="site-header-row">
        <a className="nav-logo" href="#home" aria-label="Kanhaiya Chauhan, home">KC</a>
        <nav id="site-nav" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main">
          {links.map((label) => {
            const id = label.toLowerCase();
            return (
              <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} onClick={() => setOpen(false)}>{label}</a>
            );
          })}
          <a href={RESUME} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Resume</a>
        </nav>
        <ThemeToggle />
        <button
          type="button"
          className="menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>
      <motion.div className="scroll-bar" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    </header>
  );
}

export default Navbar;
