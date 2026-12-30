import { useEffect, useRef, useState } from "react";
import { seeded } from "./space";
import "./SkillUniverse.css";

// Orbit sizes as a share of the stage's half width and half height. The asteroid belt sits between them.
const INNER = { x: 0.46, y: 0.44, speed: 1.4 };
const BELT = { x: 0.67, y: 0.62, speed: 1.15 };
const OUTER = { x: 0.88, y: 0.8, speed: 1 };
const EDGE = 10;
// The sun sits a little above the middle, leaving room for the lowest labels. Keep in step with --centre in the CSS.
const CENTRE = 0.47;
const TURN = Math.PI * 2;

// About a third of the skills go on the inner orbit and the rest on the outer one.
function layOut(total) {
  const inner = Math.round(total * 0.35);
  return Array.from({ length: total }, (_, index) =>
    index < inner
      ? { orbit: INNER, angle: (index / inner) * TURN }
      : { orbit: OUTER, angle: ((index - inner) / (total - inner)) * TURN + 0.3 }
  );
}

const random = seeded(42);
const dust = Array.from({ length: 220 }, () => ({
  angle: random() * TURN,
  drift: 0.93 + (random() + random()) * 0.07,
  size: 0.5 + random() ** 3 * 1.6,
  shade: 0.2 + random() * 0.6,
}));
const stars = Array.from({ length: 240 }, () => ({
  x: random(),
  y: random(),
  size: 0.4 + random() ** 4 * 1.5,
  pace: 0.6 + random() * 1.8,
  phase: random() * TURN,
}));
const SPARKS = ["#fdba74", "#f97316", "#f472b6", "#ffffff"];
// Distances from the cursor in pixels: where logos start to grow, and where beams start to connect.
const REACH = 190;
const BEAM = 340;

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

function SkillUniverse({ area }) {
  const stage = useRef(null);
  const effects = useRef(null);
  const nodes = useRef([]);
  const target = useRef(area);
  const [shown, setShown] = useState(area);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  target.current = area;
  const calm = useRef(false);
  const redraw = useRef(null);

  useEffect(() => {
    if (calm.current) setShown(area);
  }, [area]);

  useEffect(() => {
    const box = stage.current;
    const canvas = effects.current;
    const context = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    calm.current = still;
    let width = 0;
    let height = 0;
    let turn = 0.2;
    let speed = 0.002;
    let spread = still ? 1 : 0;
    let hovering = false;
    let dragX = null;
    let visible = false;
    let frame = 0;
    let meteor = null;
    let nextMeteor = 2500;
    let pointer = null;
    let leanX = 0;
    let leanY = 0;
    let sparks = [];
    let waves = [];
    const grow = [];
    const spots = [];

    const placeLogos = () => {
      const halfW = width / 2;
      const halfH = height / 2;
      const layout = layOut(shownRef.current.skills.length);
      spots.length = layout.length;
      layout.forEach(({ orbit, angle }, index) => {
        const node = nodes.current[index];
        if (!node) return;
        const a = angle + turn * orbit.speed;
        const depth = (Math.sin(a) + 1) / 2;
        let x = clamp(Math.cos(a) * orbit.x * halfW, halfW - node.offsetWidth / 2 - EDGE) * spread + leanX;
        let y = Math.sin(a) * orbit.y * halfH * spread + leanY;
        // Logos near the cursor grow and lean towards it.
        const toX = pointer ? pointer.x - halfW - x : 0;
        const toY = pointer ? pointer.y - height * CENTRE - y : 0;
        const gap = pointer ? Math.hypot(toX, toY) : Infinity;
        const near = Math.max(0, 1 - gap / REACH);
        grow[index] = (grow[index] || 0) + (near - (grow[index] || 0)) * 0.16;
        const pull = grow[index] * (1 - grow[index]) * 0.3;
        x += toX * pull;
        y += toY * pull;
        spots[index] = { x: x + halfW, y: y + height * CENTRE, link: Math.max(0, 1 - gap / BEAM) };
        node.style.transform = `translate(-50%, 0) translate(${x}px, ${y}px) scale(${spread})`;
        node.style.opacity = spread;
        node.style.zIndex = Math.round(depth * 40 + grow[index] * 40);
        node.style.setProperty("--size", 0.82 + depth * 0.26 + grow[index] ** 2 * 0.5);
        node.style.setProperty("--near", grow[index]);
      });
    };

    const burst = (x, y, count, power) => {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * TURN;
        const force = Math.random() * power;
        sparks.push({ x, y, vx: Math.cos(a) * force, vy: Math.sin(a) * force, life: 1, size: 0.8 + Math.random() * 2, colour: SPARKS[Math.floor(Math.random() * SPARKS.length)] });
      }
      sparks = sparks.slice(-220);
    };

    const drawCursor = (time) => {
      if (pointer) {
        const light = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
        light.addColorStop(0, "rgb(249 115 22 / 0.26)");
        light.addColorStop(0.5, "rgb(219 39 119 / 0.1)");
        light.addColorStop(1, "rgb(219 39 119 / 0)");
        context.globalAlpha = 1;
        context.fillStyle = light;
        context.fillRect(0, 0, width, height);

        // Energy beams from the cursor to the logos around it.
        spots.forEach((spot, index) => {
          if (!spot || !spot.link) return;
          const beam = context.createLinearGradient(pointer.x, pointer.y, spot.x, spot.y);
          beam.addColorStop(0, "#fdba74");
          beam.addColorStop(1, "#ec4899");
          context.globalAlpha = Math.min(1, spot.link * 2.2);
          context.strokeStyle = beam;
          context.lineWidth = 1.2 + spot.link * 2;
          const bend = Math.sin(time * 0.002 + index) * 22;
          const midX = (pointer.x + spot.x) / 2 + bend;
          const midY = (pointer.y + spot.y) / 2 - bend;
          context.beginPath();
          context.moveTo(pointer.x, pointer.y);
          context.quadraticCurveTo(midX, midY, spot.x, spot.y);
          context.stroke();
          const t = (time * 0.0012 + index * 0.37) % 1;
          const k = 1 - t;
          context.fillStyle = "#fff";
          context.beginPath();
          context.arc(k * k * pointer.x + 2 * k * t * midX + t * t * spot.x, k * k * pointer.y + 2 * k * t * midY + t * t * spot.y, 2.6, 0, TURN);
          context.fill();
        });
      }

      waves = waves.filter((wave) => time - wave.start < 900);
      waves.forEach((wave) => {
        const life = Math.max(0, (time - wave.start) / 900);
        context.globalAlpha = (1 - life) ** 2;
        context.strokeStyle = "#fb923c";
        context.lineWidth = 3 * (1 - life) + 0.5;
        context.beginPath();
        context.arc(wave.x, wave.y, 12 + life * 230, 0, TURN);
        context.stroke();
      });

      sparks = sparks.filter((spark) => spark.life > 0.03);
      sparks.forEach((spark) => {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.96;
        spark.vy *= 0.96;
        spark.life *= 0.955;
        context.globalAlpha = spark.life;
        context.fillStyle = spark.colour;
        context.beginPath();
        context.arc(spark.x, spark.y, spark.size * spark.life + 0.3, 0, TURN);
        context.fill();
      });
    };

    const drawEffects = (time) => {
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      context.fillStyle = "#fff";
      stars.forEach((star) => {
        // Bigger stars are closer, so they shift more when the cursor moves.
        const x = star.x * width - leanX * star.size * 1.6;
        const y = star.y * height - leanY * star.size * 1.6;
        context.globalAlpha = still ? 0.6 : 0.5 + Math.sin(time * 0.001 * star.pace + star.phase) * 0.35;
        context.beginPath();
        context.arc(x, y, star.size, 0, TURN);
        context.fill();
      });

      context.fillStyle = "#fdba74";
      dust.forEach((grain) => {
        const a = grain.angle + turn * BELT.speed;
        const depth = (Math.sin(a) + 1) / 2;
        const size = grain.size * (0.7 + depth * 0.7);
        context.globalAlpha = grain.shade * (0.35 + depth * 0.65);
        context.fillRect(
          width / 2 + leanX + (Math.cos(a) * BELT.x * grain.drift * width) / 2,
          height * CENTRE + leanY + (Math.sin(a) * BELT.y * grain.drift * height) / 2,
          size,
          size
        );
      });

      if (!still && !meteor && time > nextMeteor) {
        meteor = { start: time, x: (0.05 + Math.random() * 0.6) * width, y: Math.random() * 0.3 * height };
        nextMeteor = time + 5000 + Math.random() * 5000;
      }
      if (meteor) {
        const life = (time - meteor.start) / 900;
        if (life >= 1) meteor = null;
        else {
          const x = meteor.x + life * 380;
          const y = meteor.y + life * 170;
          const tail = context.createLinearGradient(x, y, x - 130, y - 58);
          tail.addColorStop(0, "#fff");
          tail.addColorStop(1, "rgb(160 200 255 / 0)");
          context.globalAlpha = Math.sin(life * Math.PI);
          context.strokeStyle = tail;
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x - 130, y - 58);
          context.stroke();
        }
      }
      if (!still) drawCursor(time);
      context.globalAlpha = 1;
    };

    const draw = (time = 0) => {
      const wantX = pointer && !still ? (pointer.x / width - 0.5) * 18 : 0;
      const wantY = pointer && !still ? (pointer.y / height - 0.5) * 10 : 0;
      leanX += (wantX - leanX) * 0.07;
      leanY += (wantY - leanY) * 0.07;
      box.style.setProperty("--lean-x", `${leanX}px`);
      box.style.setProperty("--lean-y", `${leanY}px`);
      placeLogos();
      drawEffects(time);
    };

    const tick = (time) => {
      // Changing area: pull the old skills into the sun, swap, send the new ones out.
      const leaving = target.current !== shownRef.current;
      spread += ((leaving ? 0 : 1) - spread) * (leaving ? 0.2 : 0.07);
      if (leaving && spread < 0.04) setShown(target.current);
      if (dragX === null) {
        speed += ((hovering ? 0.0003 : 0.002) - speed) * 0.05;
        turn += speed;
      }
      draw(time);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const locate = (event) => {
      const edge = box.getBoundingClientRect();
      return { x: event.clientX - edge.left, y: event.clientY - edge.top };
    };
    const onDown = (event) => {
      dragX = event.clientX;
      const spot = locate(event);
      if (!still) {
        waves.push({ ...spot, start: performance.now() });
        burst(spot.x, spot.y, 34, 6);
      }
      box.setPointerCapture(event.pointerId);
    };
    const onMove = (event) => {
      if (!still) {
        pointer = locate(event);
        burst(pointer.x, pointer.y, 2, 0.9);
      }
      if (dragX === null) return;
      const step = (dragX - event.clientX) * 0.003;
      dragX = event.clientX;
      turn += step;
      speed = clamp(step, 0.04);
      if (still) draw();
    };
    const onUp = () => { dragX = null; };
    const onEnter = () => { hovering = true; };
    const onLeave = () => { hovering = false; pointer = null; };

    const sizes = new ResizeObserver(() => {
      if (box.clientWidth === width && box.clientHeight === height) return;
      width = box.clientWidth;
      height = box.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      draw();
    });
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      box.classList.toggle("is-paused", !visible);
      if (visible && !frame && !still) frame = requestAnimationFrame(tick);
    }, { threshold: 0.1 });
    sizes.observe(box);
    views.observe(box);
    const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerenter: onEnter, pointerleave: onLeave };
    Object.entries(events).forEach(([name, handler]) => box.addEventListener(name, handler));
    redraw.current = draw;
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      Object.entries(events).forEach(([name, handler]) => box.removeEventListener(name, handler));
    };
  }, []);

  useEffect(() => { redraw.current?.(); }, [shown]);

  const Core = area.icon;
  return (
    <div className="universe" ref={stage} aria-hidden="true">
      <canvas className="universe-sky" ref={effects} />
      <svg className="universe-orbits" viewBox="-100 -100 200 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="orbit-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f97316" stopOpacity="0.8" />
            <stop offset="0.5" stopColor="#f97316" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ec4899" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        {[INNER, OUTER].map((orbit) => (
          <ellipse key={orbit.x} cy={CENTRE * 200 - 100} rx={orbit.x * 100} ry={orbit.y * 100} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="core"><Core key={area.name} /></div>
      {shown.skills.map(({ title, src, icon: Icon }, index) => (
        <span key={`${shown.name}-${title}`} className="planet" ref={(node) => { nodes.current[index] = node; }}>
          <span className={src ? "orb is-logo" : "orb"}>{src ? <img src={src} alt="" draggable="false" /> : <Icon />}</span>
          <b>{title}</b>
        </span>
      ))}
    </div>
  );
}

export default SkillUniverse;
