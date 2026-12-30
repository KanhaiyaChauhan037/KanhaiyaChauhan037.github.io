import { useEffect, useRef } from "react";
import { useColorMode } from "@chakra-ui/react";

const LINK = 130;
const REACH = 190;

// Fixed behind the whole page: a drifting network of nodes that connect to each other and to the mouse.
function NeuralBackground() {
  const ref = useRef(null);
  const { colorMode } = useColorMode();
  const colors = useRef(null);
  const repaint = useRef(null);
  colors.current = colorMode === "dark"
    ? { rgb: "251, 146, 60", near: "#fdba74", boost: 1 }
    : { rgb: "194, 65, 12", near: "#c2410c", boost: 1.3 };

  useEffect(() => { repaint.current?.(); }, [colorMode]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let nodes = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let mouse = null;

    const line = (a, b, alpha) => {
      ctx.strokeStyle = `rgba(${colors.current.rgb}, ${alpha * colors.current.boost})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      nodes.forEach((node, i) => {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const gap = Math.hypot(node.x - nodes[j].x, node.y - nodes[j].y);
          if (gap < LINK) line(node, nodes[j], (1 - gap / LINK) * 0.22);
        }
        const near = mouse ? Math.hypot(node.x - mouse.x, node.y - mouse.y) : REACH;
        if (near < REACH) line(node, mouse, (1 - near / REACH) * 0.75);
        ctx.beginPath();
        ctx.arc(node.x, node.y, near < REACH ? 2.8 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle = near < REACH ? colors.current.near : `rgba(${colors.current.rgb}, 0.5)`;
        ctx.fill();
      });
    };

    repaint.current = paint;

    const tick = () => {
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx = Math.abs(node.vx) * (node.x < 0 ? 1 : -1);
        if (node.y < 0 || node.y > height) node.vy = Math.abs(node.vy) * (node.y < 0 ? 1 : -1);
      });
      paint();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const sameWidth = width === canvas.clientWidth;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Keep the nodes when only the height changes (mobile address bar).
      if (!sameWidth || !nodes.length) {
        nodes = Array.from({ length: Math.min(100, Math.round((width * height) / 13000)) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
        }));
      }
      paint();
    };

    const onMove = (event) => {
      if (event.pointerType !== "touch") mouse = { x: event.clientX, y: event.clientY };
    };
    const onLeave = () => { mouse = null; };
    const root = document.documentElement;

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    if (!still) {
      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onMove, { passive: true });
      root.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="site-net" aria-hidden="true" />;
}

export default NeuralBackground;
