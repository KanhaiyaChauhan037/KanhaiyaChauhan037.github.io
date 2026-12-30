import { flushSync } from "react-dom";
import { useColorMode } from "@chakra-ui/react";
import { FiMoon, FiSun } from "react-icons/fi";

function ThemeToggle() {
  const { colorMode, toggleColorMode } = useColorMode();
  const dark = colorMode === "dark";

  // The new theme opens as a circle growing out of the switch, where supported.
  const onClick = (event) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) {
      toggleColorMode();
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => flushSync(toggleColorMode));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
  };

  return (
    <button type="button" className="theme-toggle" role="switch" aria-checked={dark} aria-label="Dark mode" onClick={onClick}>
      <FiSun aria-hidden /><FiMoon aria-hidden />
      <span>{dark ? <FiMoon aria-hidden /> : <FiSun aria-hidden />}</span>
    </button>
  );
}

export default ThemeToggle;
