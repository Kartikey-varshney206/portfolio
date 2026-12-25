import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { technologies, type Technology } from "./techData";
import "./technology-snake.css";

type Point = { x: number; y: number };
type MotionMode = "idle" | "following" | "returning";
type IdleProfile = {
  phaseX: number;
  phaseY: number;
  speedX: number;
  speedY: number;
  amplitudeX: number;
  amplitudeY: number;
  tilt: number;
};

const FOLLOW_GAP = 40;
const BACKTRACK_SEED = FOLLOW_GAP * 3;
const MAX_PATH_POINTS = 320;
const RETURN_MIN_MS = 1800;
const RETURN_RANGE_MS = 1000;

// Keep the orbit inventory explicit and derived from the catalog so unrelated
// skills never leak into this focused visual field.
const ORBIT_NAMES = [
  "HTML5", "CSS", "JavaScript", "TypeScript", "Python", "Java", "C++", "C", "Kotlin",
  "Stitch", "Figma", "Docker", "ElevenLabs", "MongoDB", "Databricks", "TensorFlow",
  "Keras", "Gradle", "Neo4j", "Kubernetes", "Raspberry Pi", "Arduino",
] as const;

// These authentic source marks are black; use a reversed monochrome treatment
// in this dark field rather than leaving their silhouettes almost invisible.
const LIGHT_MARKS = new Set(["Java", "Figma", "ElevenLabs", "Keras", "Gradle", "Kubernetes"]);

const SCATTER = [
  { x: 0.10, y: 0.16 }, { x: 0.29, y: 0.11 }, { x: 0.50, y: 0.13 }, { x: 0.72, y: 0.12 }, { x: 0.90, y: 0.19 },
  { x: 0.17, y: 0.31 }, { x: 0.39, y: 0.27 }, { x: 0.62, y: 0.28 }, { x: 0.83, y: 0.32 },
  { x: 0.09, y: 0.49 }, { x: 0.27, y: 0.46 }, { x: 0.73, y: 0.48 }, { x: 0.91, y: 0.53 },
  { x: 0.16, y: 0.68 }, { x: 0.39, y: 0.72 }, { x: 0.62, y: 0.70 }, { x: 0.84, y: 0.68 },
  { x: 0.10, y: 0.86 }, { x: 0.30, y: 0.90 }, { x: 0.50, y: 0.86 }, { x: 0.70, y: 0.90 }, { x: 0.89, y: 0.84 },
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

function seededValue(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function makeIdleProfiles(count: number): IdleProfile[] {
  return Array.from({ length: count }, (_, index) => ({
    phaseX: seededValue(index + 1) * Math.PI * 2,
    phaseY: seededValue(index + 21) * Math.PI * 2,
    speedX: 0.00016 + seededValue(index + 41) * 0.00012,
    speedY: 0.00013 + seededValue(index + 61) * 0.00015,
    amplitudeX: 18 + seededValue(index + 81) * 24,
    amplitudeY: 14 + seededValue(index + 101) * 22,
    tilt: seededValue(index + 121) * Math.PI * 2,
  }));
}

const orbitTechnologies: Technology[] = ORBIT_NAMES.map(name => {
  const match = technologies.find(technology => technology.name === name);
  if (!match) throw new Error(`Orbit technology is missing from the catalog: ${name}`);
  // The existing catalog keeps the upstream HTML5 slug, while the visual
  // label follows the requested short mark: HTML.
  return name === "HTML5" ? { ...match, name: "HTML" } : match;
});
const idleProfiles = makeIdleProfiles(orbitTechnologies.length);

export default function TechnologySnake() {
  const fieldRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const trailRef = useRef<Point[]>([]);
  const pointerRef = useRef<Point>({ x: 0, y: 0 });
  const entryPointRef = useRef<Point | null>(null);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const scatterPositionsRef = useRef<Point[]>([]);
  const positionsRef = useRef<Point[]>([]);
  const returnStartsRef = useRef<Point[]>([]);
  const returnStartedAtRef = useRef(0);
  const returnDurationsRef = useRef<number[]>(orbitTechnologies.map((_, index) => RETURN_MIN_MS + (index * 307) % RETURN_RANGE_MS));
  const modeRef = useRef<MotionMode>("idle");
  const activeRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const motionTimeRef = useRef(0);
  const idleStartedAtRef = useRef(0);
  const followingRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const inViewRef = useRef(true);
  const pageVisibleRef = useRef(true);
  const [active, setActive] = useState(false);
  const [following, setFollowing] = useState(0);
  const [activeName, setActiveName] = useState("");

  function cancelScheduledFrame() {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }

  function applyPosition(node: HTMLSpanElement, point: Point) {
    const halfWidth = node.offsetWidth / 2 || 27;
    const halfHeight = node.offsetHeight / 2 || 27;
    node.style.transform = `translate3d(${point.x - halfWidth}px, ${point.y - halfHeight}px, 0)`;
  }

  function scheduleFrame() {
    const mode = modeRef.current;
    const needsOneShot = mode === "following" || mode === "returning";
    if (!fieldRef.current || !inViewRef.current || !pageVisibleRef.current || (!needsOneShot && reducedMotionRef.current) || rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(renderFrame);
  }

  function renderFrame(timestamp: number) {
    rafRef.current = null;
    const field = fieldRef.current;
    const mode = modeRef.current;
    if (!field || !field.isConnected || !inViewRef.current || !pageVisibleRef.current) return;

    const { width, height } = dimensionsRef.current;
    if (!width || !height) return;

    const elapsed = lastFrameRef.current ? clamp(timestamp - lastFrameRef.current, 1, 48) : 16;
    lastFrameRef.current = timestamp;
    motionTimeRef.current += elapsed;

    if (mode === "following") {
      const easing = reducedMotionRef.current ? 1 : 1 - Math.exp(-elapsed / 82);
      let available = 0;
      let settling = false;

      nodeRefs.current.forEach((node, index) => {
        if (!node) return;
        const target = pointBehind(trailRef.current, (index + 1) * FOLLOW_GAP);
        if (!target) return;
        available += 1;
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
        applyPosition(node, next);
      });

      if (available !== followingRef.current) {
        followingRef.current = available;
        setFollowing(available);
      }
      if (settling) scheduleFrame();
      return;
    }

    if (mode === "returning") {
      let complete = true;
      const elapsedSinceLeave = timestamp - returnStartedAtRef.current;
      nodeRefs.current.forEach((node, index) => {
        if (!node) return;
        const home = scatterPositionsRef.current[index];
        const from = returnStartsRef.current[index] ?? home;
        if (!home) return;
        const progress = clamp(elapsedSinceLeave / returnDurationsRef.current[index], 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        const next = {
          x: from.x + (home.x - from.x) * (reducedMotionRef.current ? 1 : eased),
          y: from.y + (home.y - from.y) * (reducedMotionRef.current ? 1 : eased),
        };
        positionsRef.current[index] = next;
        applyPosition(node, next);
        if (progress < 1) complete = false;
      });

      if (!complete && !reducedMotionRef.current) {
        scheduleFrame();
        return;
      }
      positionsRef.current = scatterPositionsRef.current.map(point => ({ ...point }));
      modeRef.current = "idle";
      idleStartedAtRef.current = motionTimeRef.current;
      lastFrameRef.current = timestamp;
    }

    if (modeRef.current !== "idle" || reducedMotionRef.current) return;

    const idleAge = motionTimeRef.current - idleStartedAtRef.current;
    const blend = clamp(idleAge / 900, 0, 1);
    let moving = false;
    nodeRefs.current.forEach((node, index) => {
      if (!node) return;
      const home = scatterPositionsRef.current[index];
      const profile = idleProfiles[index];
      if (!home || !profile) return;
      const t = motionTimeRef.current;
      const offset = {
        x: (Math.sin(t * profile.speedX + profile.phaseX) + Math.sin(t * profile.speedY * 0.63 + profile.tilt)) * profile.amplitudeX * 0.5 * blend,
        y: (Math.cos(t * profile.speedY + profile.phaseY) + Math.sin(t * profile.speedX * 0.71 + profile.tilt)) * profile.amplitudeY * 0.5 * blend,
      };
      const goal = {
        x: boundedCenter(home.x + offset.x, node.offsetWidth || 54, width),
        y: boundedCenter(home.y + offset.y, node.offsetHeight || 54, height),
      };
      const current = positionsRef.current[index] ?? home;
      const easing = 1 - Math.exp(-elapsed / 260);
      const next = {
        x: current.x + (goal.x - current.x) * easing,
        y: current.y + (goal.y - current.y) * easing,
      };
      positionsRef.current[index] = next;
      applyPosition(node, next);
      moving = true;
    });
    if (moving) scheduleFrame();
  }

  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      reducedMotionRef.current = reducedMotion.matches;
      if (reducedMotion.matches) {
        cancelScheduledFrame();
        if (modeRef.current === "idle") {
          positionsRef.current = scatterPositionsRef.current.map(point => ({ ...point }));
          nodeRefs.current.forEach((node, index) => {
            const home = scatterPositionsRef.current[index];
            if (node && home) applyPosition(node, home);
          });
        } else {
          scheduleFrame();
        }
      } else {
        lastFrameRef.current = 0;
        scheduleFrame();
      }
    };

    const layout = () => {
      const width = field.clientWidth;
      const height = field.clientHeight;
      if (!width || !height) return;
      const previous = dimensionsRef.current;
      const hadPreviousDimensions = previous.width > 0 && previous.height > 0;
      dimensionsRef.current = { width, height };

      const nextScatter: Point[] = [];
      const nextPositions: Point[] = [];
      nodeRefs.current.forEach((node, index) => {
        if (!node) return;
        const halfWidth = node.offsetWidth / 2 || 27;
        const halfHeight = node.offsetHeight / 2 || 27;
        const scatter = SCATTER[index] ?? SCATTER[index % SCATTER.length];
        const center = {
          x: boundedCenter(scatter.x * width, node.offsetWidth || 54, width),
          y: boundedCenter(scatter.y * height, node.offsetHeight || 54, height),
        };
        node.style.setProperty("--scatter-x", `${center.x - halfWidth}px`);
        node.style.setProperty("--scatter-y", `${center.y - halfHeight}px`);
        nextScatter[index] = center;

        const existing = positionsRef.current[index];
        const scaled = hadPreviousDimensions && existing
          ? { x: clamp(existing.x * width / previous.width, 0, width), y: clamp(existing.y * height / previous.height, 0, height) }
          : center;
        nextPositions[index] = scaled;
      });

      scatterPositionsRef.current = nextScatter;
      positionsRef.current = nextPositions;
      if (!hadPreviousDimensions) {
        pointerRef.current = { x: width / 2, y: height / 2 };
        idleStartedAtRef.current = motionTimeRef.current;
      } else {
        const scaleX = width / previous.width;
        const scaleY = height / previous.height;
        trailRef.current = trailRef.current.map(point => ({ x: clamp(point.x * scaleX, 8, width - 8), y: clamp(point.y * scaleY, 8, height - 8) }));
        pointerRef.current = { x: clamp(pointerRef.current.x * scaleX, 8, width - 8), y: clamp(pointerRef.current.y * scaleY, 8, height - 8) };
        returnStartsRef.current = returnStartsRef.current.map(point => ({ x: point.x * scaleX, y: point.y * scaleY }));
      }
      nodeRefs.current.forEach((node, index) => {
        const point = nextPositions[index];
        if (node && point) applyPosition(node, point);
      });
      scheduleFrame();
    };

    const intersectionObserver = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(entries => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
        if (inViewRef.current) {
          lastFrameRef.current = 0;
          scheduleFrame();
        } else {
          cancelScheduledFrame();
        }
      }, { threshold: 0.01 })
      : null;
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layout) : null;
    const onVisibilityChange = () => {
      pageVisibleRef.current = document.visibilityState === "visible";
      if (pageVisibleRef.current) {
        lastFrameRef.current = 0;
        scheduleFrame();
      } else {
        cancelScheduledFrame();
      }
    };

    layout();
    updateMotionPreference();
    intersectionObserver?.observe(field);
    resizeObserver?.observe(field);
    window.addEventListener("resize", layout);
    reducedMotion.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", layout);
      reducedMotion.removeEventListener("change", updateMotionPreference);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      cancelScheduledFrame();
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
    modeRef.current = "following";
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
    const hovered = (event.target as HTMLElement).closest<HTMLElement>("[data-tech-name]")?.dataset.techName ?? "";
    setActiveName(previous => previous === hovered ? previous : hovered);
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
    modeRef.current = "returning";
    trailRef.current = [];
    entryPointRef.current = null;
    lastFrameRef.current = 0;
    returnStartedAtRef.current = performance.now();
    returnStartsRef.current = positionsRef.current.map(point => ({ ...point }));
    followingRef.current = 0;
    setActive(false);
    setActiveName("");
    setFollowing(0);

    if (reducedMotionRef.current) {
      positionsRef.current = scatterPositionsRef.current.map(point => ({ ...point }));
      nodeRefs.current.forEach((node, index) => {
        const home = scatterPositionsRef.current[index];
        if (node && home) applyPosition(node, home);
      });
      modeRef.current = "idle";
      idleStartedAtRef.current = motionTimeRef.current;
      return;
    }
    scheduleFrame();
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
      <p>{orbitTechnologies.length} familiar marks. The first slips behind your cursor; the rest trace its path, one by one.</p>
    </div>
    <div className="tech-field-meta"><span>{active ? `FOLLOWING / ${following} OF ${orbitTechnologies.length}` : `SCATTERED / ${orbitTechnologies.length} MARKS`}</span><span>MOVE POINTER · DRAG · OR USE ARROW KEYS</span></div>
    <div
      className={`tech-field${active ? " tech-field-active" : ""}`}
      ref={fieldRef}
      tabIndex={0}
      role="group"
      aria-label={`Interactive technology orbit. Move your pointer or use arrow keys to gather ${orbitTechnologies.length} technology logos into a following sequence.`}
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
        className={`tech-chip${LIGHT_MARKS.has(tech.name) ? " tech-chip--light" : ""}`}
        key={tech.name}
        ref={node => { nodeRefs.current[index] = node; }}
        data-tech-name={tech.name}
        aria-hidden="true"
        style={{ "--scatter-x": "0px", "--scatter-y": "0px" } as CSSProperties}
      >
        <span className="tech-chip-float"><img className="tech-chip-icon" src={`${import.meta.env.BASE_URL}tech-icons/${tech.icon}.svg`} alt="" loading="lazy" /></span>
      </span>)}
    </div>
    <ul className="tech-screenreader-list" aria-label="Technology logos in the orbit">{orbitTechnologies.map(tech => <li key={tech.name}>{tech.name}</li>)}</ul>
    <div className="tech-constellation-foot"><span>HOVER A MARK FOR ITS NAME</span><span>NOT A PROFICIENCY RANKING</span></div>
  </section>;
}
