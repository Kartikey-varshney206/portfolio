import { useEffect, useRef } from "react";
import "./scroll-story.css";

type StoryItem = {
  text: string;
  label: string;
  kind: "display" | "phrase" | "step";
};

const STORY_ITEMS: readonly StoryItem[] = [
  { text: "IDEA", label: "IDEA", kind: "display" },
  { text: "Ideas are the starting point.", label: "Ideas are the starting point", kind: "phrase" },
  { text: "MAKING", label: "MAKING", kind: "display" },
  { text: "Making is the interesting part.", label: "Making is the interesting part", kind: "phrase" },
  { text: "BUILD", label: "BUILD", kind: "step" },
  { text: "BREAK", label: "BREAK", kind: "step" },
  { text: "LEARN", label: "LEARN", kind: "step" },
  { text: "REPEAT", label: "REPEAT", kind: "step" },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export type ScrollStoryProps = {
  id?: string;
  className?: string;
};

export default function ScrollStory({ id, className = "" }: ScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const meter = meterRef.current;
    const counter = counterRef.current;
    if (!section || !stage || !meter || !counter) return;

    const root = section;
    const stickyStage = stage;
    const progressMeter = meter;
    const progressCounter = counter;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-ss-item]"));
    const total = STORY_ITEMS.length;
    let frame: number | null = null;
    let lastPercent = -1;
    let lastActive = -2;

    function paint(progress: number, reduced: boolean) {
      const value = reduced ? 1 : clamp(progress, 0, 1);
      root.style.setProperty("--ss-progress", String(value));
      root.style.setProperty("--ss-entry-opacity", reduced ? "1" : String(clamp(value * 16, 0, 1)));

      items.forEach((item, index) => {
        const fill = reduced ? 1 : clamp(value * total - index, 0, 1);
        item.style.setProperty("--ss-reveal", `${(fill * 100).toFixed(2)}%`);
      });

      const percent = Math.round(value * 100);
      if (percent !== lastPercent) {
        progressMeter.setAttribute("aria-valuenow", String(percent));
        lastPercent = percent;
      }

      const active = value <= 0 && !reduced ? -1 : Math.min(total - 1, Math.floor(value * total));
      if (active !== lastActive) {
        const count = active < 0 ? 0 : active + 1;
        progressCounter.textContent = `${String(count).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        progressMeter.setAttribute(
          "aria-valuetext",
          active < 0 ? "Waiting to begin" : `${STORY_ITEMS[active].label}, step ${active + 1} of ${total}`
        );
        lastActive = active;
      }
    }

    function draw() {
      frame = null;
      if (motionPreference.matches) {
        paint(1, true);
        return;
      }

      const sectionTop = root.getBoundingClientRect().top;
      const scrollRange = Math.max(1, root.offsetHeight - stickyStage.getBoundingClientRect().height);
      paint(clamp(-sectionTop / scrollRange, 0, 1), false);
    }

    function scheduleDraw() {
      if (frame === null) frame = window.requestAnimationFrame(draw);
    }

    // Draw once immediately; subsequent scroll and resize events are RAF-throttled.
    draw();
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", scheduleDraw);
    motionPreference.addEventListener("change", scheduleDraw);

    return () => {
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", scheduleDraw);
      motionPreference.removeEventListener("change", scheduleDraw);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  const rootClass = ["ss-scroll-story", className].filter(Boolean).join(" ");

  return (
    <section
      ref={sectionRef}
      id={id}
      className={rootClass}
      aria-label="Kartikey Varshney — a story about making"
    >
      <div className="ss-stage" ref={stageRef}>
        <div className="ss-stage-inner">
          <div className="ss-stage-content">
            <div className="ss-topline">
              <p className="ss-signature" aria-hidden="true">
                KARTIKEY VARSHNEY <span>/</span> 03 — NOTES ON MAKING
              </p>
              <div
                className="ss-meter"
                ref={meterRef}
                role="progressbar"
                aria-label="Story progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
                aria-valuetext="Waiting to begin"
              >
                <span className="ss-counter" ref={counterRef} aria-hidden="true">00 / 08</span>
                <span className="ss-progress-track" aria-hidden="true">
                  <span className="ss-progress-fill" />
                </span>
              </div>
            </div>

            <ol className="ss-visual-story" aria-hidden="true">
              {STORY_ITEMS.map((item, index) => (
                <li className={`ss-item ss-item--${item.kind}`} data-ss-item={index} key={item.text}>
                  <span className="ss-reveal-text">
                    {item.text}
                    <span className="ss-word-fill">{item.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="ss-bottomline" aria-hidden="true">
              <span>ONE THING LEADS TO ANOTHER</span>
              <span>01—08 / A WORKING LOOP</span>
            </div>
          </div>
        </div>
      </div>

      <ol className="ss-sr-only" aria-label="Story sequence">
        <li><strong>IDEA</strong></li>
        <li>Ideas are the starting point.</li>
        <li><strong>MAKING</strong></li>
        <li>Making is the interesting part.</li>
        <li><strong>BUILD</strong></li>
        <li><strong>BREAK</strong></li>
        <li><strong>LEARN</strong></li>
        <li><strong>REPEAT</strong></li>
      </ol>
    </section>
  );
}
