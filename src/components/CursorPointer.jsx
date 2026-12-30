import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./CursorPointer.css";

const CLICKABLE = 'a, button, summary, label, select, [role="button"], [role="tab"]';
const TEXT_FIELD = 'input:not([type="checkbox"]), textarea';
const TRAIL_LIFE = 380;

function CursorPointer() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduceMotion) return undefined;

    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const mouse = { x: 0, y: 0 };
    const ringPos = { x: 0, y: 0 };
    let trail = [];
    let sparks = [];
    let frame = 0;
    let last = 0;
    let visible = false;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now) => {
      const step = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Comet trail: thin and pink at the tail, thick and orange at the pointer.
      trail = trail.filter((point) => now - point.t < TRAIL_LIFE);
      ctx.lineCap = "butt";
      for (let i = 1; i < trail.length; i += 1) {
        const life = 1 - (now - trail[i].t) / TRAIL_LIFE;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.lineWidth = 1 + life * 6;
        ctx.strokeStyle = `hsla(${life * 60 - 30}, 95%, 60%, ${life * 0.6})`;
        ctx.stroke();
      }

      sparks = sparks.filter((spark) => spark.life > 0);
      sparks.forEach((spark) => {
        spark.x += spark.vx * step;
        spark.y += spark.vy * step;
        spark.vy += 0.12 * step;
        spark.life -= 0.03 * step;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, Math.max(spark.life, 0) * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${spark.hue}, 95%, 60%, ${Math.max(spark.life, 0)})`;
        ctx.fill();
      });

      // The ring follows with a delay and stretches in the direction of travel.
      const dx = mouse.x - ringPos.x;
      const dy = mouse.y - ringPos.y;
      const ease = 1 - 0.8 ** step;
      ringPos.x += dx * ease;
      ringPos.y += dy * ease;
      const distance = Math.hypot(dx, dy);
      const stretch = Math.min(distance / 160, 0.45);
      ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + stretch}, ${1 - stretch})`;

      // Sleep when nothing moves, so an idle page uses no CPU.
      frame = trail.length || sparks.length || distance > 0.1 ? requestAnimationFrame(draw) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = mouse.x;
        ringPos.y = mouse.y;
        root.classList.add("has-cursor");
      }
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
      trail.push({ x: mouse.x, y: mouse.y, t: performance.now() });
      wake();
    };

    const onOver = (event) => {
      root.classList.toggle("cursor-link", Boolean(event.target.closest?.(CLICKABLE)));
      root.classList.toggle("cursor-text", Boolean(event.target.closest?.(TEXT_FIELD)));
    };

    const onDown = (event) => {
      if (event.pointerType === "touch") return;
      root.classList.add("cursor-down");
      for (let i = 0; i < 14; i += 1) {
        const angle = (i / 14) * Math.PI * 2;
        const speed = 2 + Math.random() * 3.5;
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          hue: -30 + Math.random() * 65,
        });
      }
      wake();
    };
    const onUp = () => root.classList.remove("cursor-down");
    const onLeave = () => {
      visible = false;
      trail = [];
      root.classList.remove("has-cursor");
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor", "cursor-link", "cursor-text", "cursor-down");
    };
  }, []);

  return createPortal(
    <div className="cursor" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={ringRef} className="cursor-ring"><span /></div>
      <div ref={dotRef} className="cursor-dot"><span /></div>
    </div>,
    document.body
  );
}

export default CursorPointer;
