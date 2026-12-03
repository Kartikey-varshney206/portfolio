import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { technologies, type Technology } from "./techData";
import "./technology-snake.css";

type Point = { x: number; y: number };
const FOLLOW_GAP = 40;
const BACKTRACK_SEED = FOLLOW_GAP * 3;
const MAX_PATH_POINTS = 320;
const ORBIT_NAMES = [
  "Python", "Java", "JavaScript", "TypeScript", "Kotlin", "Rust", "React",
  "Android", "PostgreSQL", "MongoDB", "Neo4j", "TensorFlow", "OpenCV", "ElevenLabs",
];
const orbitTechnologies: Technology[] = ORBIT_NAMES.map(name => {
  const match = technologies.find(technology => technology.name === name);
  if (!match) throw new Error(`Orbit technology is missing from the catalog: ${name}`);
  return match;
});
const SCATTER = [
  { x: 0.13, y: 0.18 }, { x: 0.72, y: 0.15 },
  { x: 0.30, y: 0.31 }, { x: 0.87, y: 0.30 },
  { x: 0.16, y: 0.47 }, { x: 0.70, y: 0.48 },
  { x: 0.35, y: 0.65 }, { x: 0.86, y: 0.67 },
  { x: 0.13, y: 0.82 }, { x: 0.70, y: 0.84 },
  { x: 0.36, y: 0.42 }, { x: 0.86, y: 0.49 },
  { x: 0.25, y: 0.76 }, { x: 0.79, y: 0.20 },
];
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function boundedCenter(value: number, size: number, extent: number) {
  const half = size / 2;
  const min = Math.min(extent / 2, half + 4);
  const max = Math.max(min, extent - half - 4);
  return clamp(value, min, max);
}

function pointBehind(trail: Point[], distance: number): Point | null {
  if (trail.length < 2) return null;
  let remaining = distance;
  let current = trail[trail.length - 1];
  for (let index = trail.length - 2; index >= 0; index -= 1) {
    const previous = trail[index];
    const length = Math.hypot(current.x - previous.x, current.y - previous.y);
    if (length >= remaining && length > 0) {
      const ratio = remaining / length;
      return { x: current.x + (previous.x - current.x) * ratio, y: current.y + (previous.y - current.y) * ratio };
    }
    remaining -= length;
    current = previous;
  }
  return null;
}

export default function TechnologySnake() {
  const fieldRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const trailRef = useRef<Point[]>([]);
  const pointerRef = useRef<Point>({ x: 0, y: 0 });
  const entryPointRef = useRef<Point | null>(null);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const scatterPositionsRef = useRef<Point[]>([]);
  const positionsRef = useRef<Point[]>([]);
  const activeRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const followingRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const [active, setActive] = useState(false);
  const [following, setFollowing] = useState(0);
  const [activeName, setActiveName] = useState("");

  function renderFrame(timestamp: number) {
    rafRef.current = null;
    if (!activeRef.current) return;

    const { width, height } = dimensionsRef.current;
    if (!width || !height) return;

    const elapsed = lastFrameRef.current ? clamp(timestamp - lastFrameRef.current, 1, 48) : 16;
    lastFrameRef.current = timestamp;
    const easing = reducedMotionRef.current ? 1 : 1 - Math.exp(-elapsed / 82);
    let available = 0;
    let settling = false;

    nodeRefs.current.forEach((node, index) => {
      if (!node) return;
      const target = pointBehind(trailRef.current, (index + 1) * FOLLOW_GAP);
      if (!target) return;
      available += 1;

      const halfWidth = node.offsetWidth / 2 || 27;
      const halfHeight = node.offsetHeight / 2 || 27;
      const goal = {
        x: boundedCenter(target.x, node.offsetWidth || 54, width),
        y: boundedCenter(target.y, node.offsetHeight || 54, height),
      };
      const current = positionsRef.current[index] ?? goal;
      const next = {
        x: current.x + (goal.x - current.x) * easing,
        y: current.y + (goal.y - current.y) * easing,
      };
      if (!reducedMotionRef.current && Math.hypot(goal.x - next.x, goal.y - next.y) > 0.65) settling = true;
      positionsRef.current[index] = next;
      node.style.transform = `translate3d(${next.x - halfWidth}px, ${next.y - halfHeight}px, 0)`;
    });

    if (available !== followingRef.current) {
      followingRef.current = available;
      setFollowing(available);
    }
    if (settling) rafRef.current = window.requestAnimationFrame(renderFrame);
  }

  function scheduleFrame() {
    if (!activeRef.current || rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(renderFrame);
  }

  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      reducedMotionRef.current = reducedMotion.matches;
      scheduleFrame();
    };

    const layout = () => {
      const width = field.clientWidth;
      const height = field.clientHeight;
      if (!width || !height) return;
      dimensionsRef.current = { width, height };

      const nextScatter: Point[] = [];
      const nextPositions: Point[] = [];
      nodeRefs.current.forEach((node, index) => {
        if (!node) return;
        const halfWidth = node.offsetWidth / 2 || 27;
        const halfHeight = node.offsetHeight / 2 || 27;
        const scatter = SCATTER[index];
        const center = {
          x: boundedCenter(scatter.x * width, node.offsetWidth || 54, width),
          y: boundedCenter(scatter.y * height, node.offsetHeight || 54, height),
        };
        node.style.setProperty("--scatter-x", `${center.x - halfWidth}px`);
        node.style.setProperty("--scatter-y", `${center.y - halfHeight}px`);
        nextScatter[index] = center;
        nextPositions[index] = activeRef.current ? (positionsRef.current[index] ?? center) : center;
        if (!activeRef.current) node.style.removeProperty("transform");
      });

      scatterPositionsRef.current = nextScatter;
      positionsRef.current = nextPositions;
      if (!activeRef.current) pointerRef.current = { x: width / 2, y: height / 2 };
      else {
        const clampPoint = (point: Point) => ({ x: clamp(point.x, 8, width - 8), y: clamp(point.y, 8, height - 8) });
        trailRef.current = trailRef.current.map(clampPoint);
        pointerRef.current = clampPoint(pointerRef.current);
        scheduleFrame();
      }
    };

    layout();
    updateMotionPreference();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layout) : null;
    observer?.observe(field);
    window.addEventListener("resize", layout);
    reducedMotion.addEventListener("change", updateMotionPreference);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", layout);
      reducedMotion.removeEventListener("change", updateMotionPreference);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, []);

  function pointFromEvent(event: PointerEvent<HTMLDivElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect();
    const { width, height } = dimensionsRef.current;
    return {
      x: clamp(event.clientX - bounds.left, 8, Math.max(8, width - 8)),
      y: clamp(event.clientY - bounds.top, 8, Math.max(8, height - 8)),
    };
  }

  function startAt(point: Point) {
    activeRef.current = true;
    setActive(true);
    pointerRef.current = point;
    entryPointRef.current = point;
    trailRef.current = [point];
    lastFrameRef.current = 0;
    scheduleFrame();
  }

  function seedBehind(point: Point, movement: Point) {
    const { width, height } = dimensionsRef.current;
    const movementLength = Math.hypot(movement.x, movement.y);
    const direction = movementLength > 0
      ? { x: -movement.x / movementLength, y: -movement.y / movementLength }
      : { x: -1, y: 0 };
    let available = Infinity;
    if (direction.x > 0) available = Math.min(available, (width - 8 - point.x) / direction.x);
    else if (direction.x < 0) available = Math.min(available, (8 - point.x) / direction.x);
    if (direction.y > 0) available = Math.min(available, (height - 8 - point.y) / direction.y);
    else if (direction.y < 0) available = Math.min(available, (8 - point.y) / direction.y);

    const length = Math.max(0, Math.min(BACKTRACK_SEED, Number.isFinite(available) ? available : 0));
    const steps = Math.max(1, Math.ceil(length / 6));
    trailRef.current = [];
    for (let index = 0; index <= steps; index += 1) {
      const distance = length * (1 - index / steps);
      trailRef.current.push({ x: point.x + direction.x * distance, y: point.y + direction.y * distance });
    }
  }

  function appendPoint(point: Point) {
    const trail = trailRef.current;
    const last = trail[trail.length - 1];
    if (!last) {
      trail.push(point);
      return;
    }
    const distance = Math.hypot(point.x - last.x, point.y - last.y);
    if (distance < 1.5) return;
    const steps = Math.max(1, Math.ceil(distance / 6));
    for (let index = 1; index <= steps; index += 1) {
      trail.push({
        x: last.x + (point.x - last.x) * index / steps,
        y: last.y + (point.y - last.y) * index / steps,
      });
    }
    if (trail.length > MAX_PATH_POINTS) trail.splice(0, trail.length - MAX_PATH_POINTS);
  }

  function enter(event: PointerEvent<HTMLDivElement>) {
    if (activeRef.current) return;
    startAt(pointFromEvent(event));
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const point = pointFromEvent(event);
    const hovered = (event.target as HTMLElement).closest<HTMLElement>("[data-tech-name]")?.dataset.techName ?? "";
    setActiveName(previous => previous === hovered ? previous : hovered);

    if (!activeRef.current) {
      startAt(point);
      return;
    }

    const entry = entryPointRef.current;
    if (entry) {
      const movement = { x: point.x - entry.x, y: point.y - entry.y };
      if (Math.hypot(movement.x, movement.y) >= 3) {
        seedBehind(entry, movement);
        entryPointRef.current = null;
      }
    }
    appendPoint(point);
    pointerRef.current = point;
    scheduleFrame();
  }

  function leave() {
    if (!activeRef.current) return;
    activeRef.current = false;
    trailRef.current = [];
    entryPointRef.current = null;
    lastFrameRef.current = 0;
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    positionsRef.current = scatterPositionsRef.current.map(point => ({ ...point }));
    followingRef.current = 0;
    setActive(false);
    setActiveName("");
    setFollowing(0);
    window.requestAnimationFrame(() => {
      if (activeRef.current) return;
      nodeRefs.current.forEach(node => node?.style.removeProperty("transform"));
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -30, y: 0 }, ArrowRight: { x: 30, y: 0 },
      ArrowUp: { x: 0, y: -30 }, ArrowDown: { x: 0, y: 30 },
    };
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();

    const { width, height } = dimensionsRef.current;
    if (!activeRef.current) {
      const center = { x: width / 2, y: height / 2 };
      startAt(center);
    }
    const previous = pointerRef.current;
    const next = {
      x: clamp(previous.x + delta.x, 8, Math.max(8, width - 8)),
      y: clamp(previous.y + delta.y, 8, Math.max(8, height - 8)),
    };
    const entry = entryPointRef.current;
    if (entry) {
      seedBehind(entry, delta);
      entryPointRef.current = null;
    }
    appendPoint(next);
    pointerRef.current = next;
    setActiveName("");
    scheduleFrame();
  }

  return <section className="tech-constellation" aria-labelledby="tech-constellation-title">
    <div className="tech-constellation-head">
      <div><span className="st-eyebrow">A STACK IN MOTION</span><h3 id="tech-constellation-title">Tools, in orbit.</h3></div>
      <p>Fourteen familiar marks. The first slips behind your cursor; the rest trace its path, one by one.</p>
    </div>
    <div className="tech-field-meta"><span>{active ? `FOLLOWING / ${following} OF ${orbitTechnologies.length}` : `SCATTERED / ${orbitTechnologies.length} MARKS`}</span><span>MOVE POINTER · DRAG · OR USE ARROW KEYS</span></div>
    <div
      className={`tech-field${active ? " tech-field-active" : ""}`}
      ref={fieldRef}
      tabIndex={0}
      role="group"
      aria-label="Interactive technology orbit. Move your pointer or use arrow keys to gather fourteen technology logos into a following sequence."
      onPointerEnter={enter}
      onPointerDown={enter}
      onPointerMove={move}
      onPointerLeave={leave}
      onKeyDown={onKeyDown}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) leave(); }}
    >
      <div className="tech-field-stars" aria-hidden="true" />
      <span className={`tech-field-name${activeName ? " is-visible" : ""}`} aria-hidden="true">{activeName}</span>
      {orbitTechnologies.map((tech, index) => <span
        className="tech-chip"
        key={tech.name}
        ref={node => { nodeRefs.current[index] = node; }}
        data-tech-name={tech.name}
        aria-hidden="true"
        style={{ "--scatter-x": "0px", "--scatter-y": "0px", "--float-delay": `${(index % 7) * -0.55}s` } as CSSProperties}
      >
        <span className="tech-chip-float"><img className="tech-chip-icon" src={`${import.meta.env.BASE_URL}tech-icons/${tech.icon}.svg`} alt="" loading="lazy" /></span>
      </span>)}
    </div>
    <ul className="tech-screenreader-list" aria-label="Technology logos in the orbit">{orbitTechnologies.map(tech => <li key={tech.name}>{tech.name}</li>)}</ul>
    <div className="tech-constellation-foot"><span>HOVER A MARK FOR ITS NAME</span><span>NOT A PROFICIENCY RANKING</span></div>
  </section>;
}
