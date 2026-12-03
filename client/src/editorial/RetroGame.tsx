import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  createGameModel,
  drawGame,
  jump,
  scoreFor,
  stepGame,
  type GameInput,
  type GameModel,
} from "./retroGameEngine";
import "./retro-game.css";

type RunMode = "ready" | "playing" | "paused" | "gameover" | "complete";
type HeldKeys = Pick<GameInput, "left" | "right" | "down">;

const STATE_ANNOUNCEMENTS: Record<RunMode, string> = {
  ready: "Ready. Move with A/D or the arrow keys. Jump with W, Arrow Up, or Space. Hit a question block for a power-up.",
  playing: "Duck is on the move. Find question blocks, collect coins, and watch for bugs, spikes, and gaps.",
  paused: "Run paused. Resume when you are ready.",
  gameover: "The duck fell or hit an obstacle. Start again to try the course from the beginning.",
  complete: "Course complete. You made it to the finish flag. Take another run whenever you like.",
};

const initialKeys = (): HeldKeys => ({ left: false, right: false, down: false });

export default function RetroGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<GameModel>(createGameModel());
  const modeRef = useRef<RunMode>("ready");
  const keysRef = useRef<HeldKeys>(initialKeys());
  const jumpRequestedRef = useRef(false);
  const frameRef = useRef(0);
  const tickRef = useRef<(timestamp: number) => void>(() => {});
  const drawRef = useRef<(model: GameModel) => void>(() => {});
  const lastTimeRef = useRef(0);
  const lastHudUpdateRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const [mode, setMode] = useState<RunMode>("ready");
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [powerups, setPowerups] = useState(0);
  const [announcement, setAnnouncement] = useState(STATE_ANNOUNCEMENTS.ready);
  const [, setReducedMotionPreference] = useState(false);

  function setRunMode(nextMode: RunMode, message?: string) {
    modeRef.current = nextMode;
    setMode(nextMode);
    setAnnouncement(message ?? STATE_ANNOUNCEMENTS[nextMode]);
  }

  function startRun(initialJump = false) {
    window.cancelAnimationFrame(frameRef.current);
    keysRef.current = initialKeys();
    jumpRequestedRef.current = false;
    let nextModel = createGameModel();
    if (initialJump) nextModel = jump(nextModel);
    modelRef.current = nextModel;
    lastTimeRef.current = 0;
    lastHudUpdateRef.current = 0;
    setScore(0);
    setCoins(0);
    setPowerups(0);
    setRunMode("playing");
    drawRef.current(nextModel);
    frameRef.current = window.requestAnimationFrame(tickRef.current);
    canvasRef.current?.focus({ preventScroll: true });
  }

  function pauseRun() {
    if (modeRef.current !== "playing") return;
    window.cancelAnimationFrame(frameRef.current);
    keysRef.current = initialKeys();
    jumpRequestedRef.current = false;
    lastTimeRef.current = 0;
    setRunMode("paused");
  }

  function resumeRun() {
    if (modeRef.current !== "paused") return;
    lastTimeRef.current = 0;
    setRunMode("playing", "Run resumed. Keep moving, and look for the crimson question blocks.");
    frameRef.current = window.requestAnimationFrame(tickRef.current);
    canvasRef.current?.focus({ preventScroll: true });
  }

  function handleCanvasKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    const key = event.key.toLowerCase();
    if (key === "p") {
      event.preventDefault();
      if (event.repeat) return;
      if (modeRef.current === "playing") pauseRun();
      else if (modeRef.current === "paused") resumeRun();
      return;
    }

    const heldKey: keyof HeldKeys | null = key === "a" || key === "arrowleft" ? "left"
      : key === "d" || key === "arrowright" ? "right"
        : key === "s" || key === "arrowdown" ? "down" : null;
    if (heldKey) {
      event.preventDefault();
      if (modeRef.current === "ready" || modeRef.current === "gameover" || modeRef.current === "complete") startRun();
      else if (modeRef.current === "paused") resumeRun();
      keysRef.current[heldKey] = true;
      return;
    }

    const jumpKey = key === "w" || key === "arrowup" || event.code === "Space";
    if (!jumpKey) return;
    event.preventDefault();
    if (event.repeat) return;
    if (modeRef.current === "ready" || modeRef.current === "gameover" || modeRef.current === "complete") {
      startRun(true);
    } else if (modeRef.current === "paused") {
      resumeRun();
    } else {
      jumpRequestedRef.current = true;
    }
  }

  function handleCanvasKeyUp(event: KeyboardEvent<HTMLCanvasElement>) {
    const key = event.key.toLowerCase();
    if (key === "a" || key === "arrowleft") keysRef.current.left = false;
    if (key === "d" || key === "arrowright") keysRef.current.right = false;
    if (key === "s" || key === "arrowdown") keysRef.current.down = false;
  }

  function handleCanvasPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    if (modeRef.current === "ready" || modeRef.current === "gameover" || modeRef.current === "complete") {
      startRun(false);
    } else if (modeRef.current === "paused") {
      resumeRun();
    } else {
      jumpRequestedRef.current = true;
    }
  }

  function clearKeys() {
    keysRef.current = initialKeys();
    jumpRequestedRef.current = false;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = (model: GameModel) => drawGame(canvas, model, reducedMotionRef.current);
    drawRef.current = draw;
    draw(modelRef.current);

    const tick = (timestamp: number) => {
      if (modeRef.current !== "playing") return;
      const delta = lastTimeRef.current === 0 ? 0 : Math.min((timestamp - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = timestamp;
      const input: GameInput = { ...keysRef.current, jump: jumpRequestedRef.current };
      jumpRequestedRef.current = false;
      const nextModel = stepGame(modelRef.current, delta, input);
      modelRef.current = nextModel;
      draw(nextModel);

      if (timestamp - lastHudUpdateRef.current >= 140 || nextModel.over || nextModel.won) {
        setScore(scoreFor(nextModel));
        setCoins(nextModel.coins);
        setPowerups(nextModel.powerups);
        lastHudUpdateRef.current = timestamp;
      }
      if (nextModel.over) {
        window.cancelAnimationFrame(frameRef.current);
        setRunMode("gameover", `Run over. Final score ${scoreFor(nextModel)}. You collected ${nextModel.coins} coins and found ${nextModel.powerups} power-up${nextModel.powerups === 1 ? "" : "s"}.`);
        return;
      }
      if (nextModel.won) {
        window.cancelAnimationFrame(frameRef.current);
        setRunMode("complete", `Course complete. Final score ${scoreFor(nextModel)}. You made it to the finish flag.`);
        return;
      }
      frameRef.current = window.requestAnimationFrame(tick);
    };
    tickRef.current = tick;

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden" && modeRef.current === "playing") {
        window.cancelAnimationFrame(frameRef.current);
        clearKeys();
        lastTimeRef.current = 0;
        setRunMode("paused", "Run paused because the page is hidden. Resume when you return.");
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      reducedMotionRef.current = preference.matches;
      setReducedMotionPreference(preference.matches);
      drawRef.current(modelRef.current);
    };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const startLabel = mode === "ready" ? "Start duck run" : mode === "complete" ? "Play again" : "Retry run";
  const pauseLabel = mode === "paused" ? "Resume run" : "Pause run";
  const overlay = mode === "ready"
    ? ["DUCK / STANDING BY", "READY TO WADDLE.", "A new idea waits past the next gap."]
    : mode === "paused"
      ? ["BUILD / ON HOLD", "TAKE A BEAT.", "The course will wait."]
      : mode === "gameover"
        ? ["RUN INTERRUPTED", "DUCK DOWN.", "Every good build can try again."]
        : ["COURSE COMPLETE", "SHIP IT.", "A good run, from idea to finish."];

  return (
    <section className="retro-game" aria-labelledby="rg-title">
      <div className="rg-heading">
        <div>
          <span className="rg-eyebrow">06 / A SMALL INTERACTIVE DETOUR</span>
          <h2 id="rg-title">Duck, build, <em>repeat.</em></h2>
        </div>
        <p>Waddle through a hand-built pixel world. Find the crimson question blocks, scoop up coins, and look out for bugs, spikes, and gaps.</p>
      </div>

      <div className="rg-console">
        <div className="rg-console-head" aria-hidden="true">
          <span><i className="rg-led" /> DUCK QUEST <b>/ 001</b></span>
          <span>KV — FIELD TEST</span>
        </div>
        <div className={`rg-stage${mode === "playing" ? " rg-stage-live" : ""}`}>
          <canvas
            ref={canvasRef}
            className="rg-canvas"
            width={800}
            height={360}
            tabIndex={0}
            role="img"
            aria-label="Original pixel-art duck platformer. Focus the game and move with A and D or the left and right arrows. Jump with W, Arrow Up or Space. Crouch with S or Arrow Down. Hit crimson question blocks for temporary speed and jump power, collect coins, avoid bugs, spikes and gaps, and reach the finish flag."
            aria-describedby="rg-canvas-description rg-controls-help"
            onKeyDown={handleCanvasKeyDown}
            onKeyUp={handleCanvasKeyUp}
            onBlur={clearKeys}
            onPointerDown={handleCanvasPointerDown}
          >
            Original duck platformer. Move with A/D or the arrow keys, jump with W, Arrow Up or Space, and crouch with S or Arrow Down. Find question blocks, collect coins, avoid hazards, and reach the finish.
          </canvas>
          <span className="rg-scanlines" aria-hidden="true" />
          {mode !== "playing" && (
            <div className={`rg-overlay rg-overlay-${mode}`} aria-hidden="true">
              <span>{overlay[0]}</span>
              <strong>{overlay[1]}</strong>
              <p>{overlay[2]}</p>
            </div>
          )}
        </div>
        <div className="rg-scorebar">
          <div className="rg-score-cell"><span>SCORE</span><strong>{String(score).padStart(5, "0")}</strong></div>
          <div className="rg-score-cell rg-coins"><span>COINS</span><strong>{String(coins).padStart(2, "0")}</strong></div>
          <div className="rg-score-cell rg-powerups"><span>POWER-UPS</span><strong>{String(powerups).padStart(2, "0")}</strong></div>
          <div className={`rg-mode-indicator rg-mode-${mode}`}><i aria-hidden="true" />{mode === "playing" ? "RUNNING" : mode === "paused" ? "PAUSED" : mode === "gameover" ? "TRY AGAIN" : mode === "complete" ? "COMPLETE" : "STANDING BY"}</div>
        </div>
      </div>

      <div className="rg-utility-row">
        <p className="rg-announcement" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
        <div className="rg-buttons" role="group" aria-label="Game controls">
          <button className="rg-button rg-button-primary" type="button" onClick={() => startRun()}>{startLabel}<span aria-hidden="true">↗</span></button>
          <button className="rg-button" type="button" disabled={mode !== "playing" && mode !== "paused"} onClick={mode === "paused" ? resumeRun : pauseRun}>{pauseLabel}<span aria-hidden="true">{mode === "paused" ? "▶" : "Ⅱ"}</span></button>
        </div>
      </div>
      <p className="rg-controls-help" id="rg-controls-help">A / D OR ← / → MOVE <i>·</i> W / ↑ / SPACE JUMP <i>·</i> S / ↓ DUCK <i>·</i> P PAUSE</p>
      <p className="rg-sr-only" id="rg-canvas-description">Hit a crimson question block from below to activate a temporary power-up and a one-hit shield. Falling into a gap or hitting an obstacle ends the run; the retry button starts the course over.</p>
    </section>
  );
}
