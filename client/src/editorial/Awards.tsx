import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from "react";
import { honorCounts, honors } from "./studioData";
import { usePortfolioMedia } from "../components/usePortfolioMedia";
import "./awards.css";

type HonorRecord = {
  id?: string;
  rank: string;
  event: string;
  detail?: string;
  latest?: boolean;
  date?: string;
};

type HonorWithId = HonorRecord & { id: string };
type ShufflePhase = "idle" | "moving" | "settling";

type PhotoStackPose = {
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
};

const rankWeight: Record<string, number> = {
  Winner: 0,
  "1st": 1,
  "2nd": 2,
  "3rd": 3,
  "Top 5": 4,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function displayDate(honor: HonorWithId) {
  return honor.date || (honor.latest ? "RECENT" : "2026");
}

function isFirstOrSecond(honor: HonorWithId) {
  return honor.rank === "Winner" || honor.rank === "1st" || honor.rank === "2nd";
}

function honorLabel(honor: HonorWithId) {
  return honor.rank === "Winner" ? "WINNER" : honor.rank.toUpperCase();
}

function mediaSource(path: string) {
  const value = path.trim();
  return /^(?:https?:)?\/\//.test(value)
    ? value
    : `${import.meta.env.BASE_URL}${value.replace(/^\/+/, "")}`;
}

function photoStackIndices(slotCount: number, frontIndex: number) {
  return Array.from({ length: slotCount }, (_, depth) => (frontIndex + depth) % slotCount);
}

function photoStackPose(depth: number, slotCount: number): PhotoStackPose {
  const centered = slotCount <= 1 ? 0 : depth / (slotCount - 1) - 0.5;
  return {
    // Percent translations keep every layer inside the scene at narrow and wide widths.
    x: centered * Math.min(8, 2.5 + slotCount * 0.28),
    y: centered * -Math.min(4, 1.2 + slotCount * 0.16),
    rotation: centered * 11 + (depth % 2 === 0 ? -0.8 : 0.8),
    zIndex: slotCount - depth + 10,
  };
}

let achievementScrollLocks = 0;
let overflowBeforeAchievements = "";

function lockAchievementScroll() {
  if (achievementScrollLocks === 0) {
    overflowBeforeAchievements = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  achievementScrollLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    achievementScrollLocks -= 1;
    if (achievementScrollLocks === 0) document.body.style.overflow = overflowBeforeAchievements;
  };
}

export type EnvelopeRevealHandle = {
  isZoomed: () => boolean;
  resetZoom: () => void;
  toggleZoom: () => void;
  focusZoom: () => void;
};

type EnvelopeRevealProps = {
  honor: HonorWithId;
  paths: string[];
  isOpen: boolean;
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
  onClose?: () => void;
  envelopePlacement: "inline" | "popup";
  panelId?: string;
};

type PhotoZoomDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  imageButtonRef: RefObject<HTMLButtonElement | null>;
  honor: HonorWithId;
  src: string;
  alt: string;
  onPhotoClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onReset: (event?: MouseEvent<HTMLButtonElement>) => void;
  onClose?: (event?: MouseEvent<HTMLButtonElement>) => void;
};

function PhotoZoomDialog({
  dialogRef,
  imageButtonRef,
  honor,
  src,
  alt,
  onPhotoClick,
  onReset,
  onClose,
}: PhotoZoomDialogProps) {
  function focusableControls(dialog: HTMLDialogElement) {
    return Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )).filter(control => !control.hidden && control.getClientRects().length > 0 && getComputedStyle(control).visibility !== "hidden" && getComputedStyle(control).display !== "none");
  }

  return (
    <dialog
      className="aw-photo-zoom-dialog"
      ref={dialogRef}
      data-aw-native-zoom-dialog="true"
      data-zoom-view="viewport"
      aria-label={`${honor.event} enlarged photograph`}
      onKeyDown={event => {
        event.stopPropagation();
        if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === "z") {
          event.preventDefault();
          onReset();
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          onReset();
          return;
        }
        if (event.key !== "Tab") return;
        const dialog = event.currentTarget;
        const controls = focusableControls(dialog);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first) {
          event.preventDefault();
          dialog.focus();
        } else if (!controls.includes(document.activeElement as HTMLElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
          event.preventDefault();
          first.focus();
        }
      }}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        onReset();
      }}
      onClick={event => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onReset();
      }}
    >
      <div className="aw-large-photo" data-zoom-view="viewport" role="group" onClick={event => {
        if (event.target === event.currentTarget) onReset();
      }}>
        <button
          className="aw-large-photo-close"
          type="button"
          onClick={event => {
            event.stopPropagation();
            onClose?.(event);
          }}
          aria-label={`Close ${honor.event} photo envelope`}
        >
          <span aria-hidden="true">×</span>
        </button>
        <button
          className="aw-large-photo-image"
          ref={imageButtonRef}
          type="button"
          onClick={event => {
            event.stopPropagation();
            onPhotoClick(event);
          }}
          aria-label="Return to photo stack and show next photo"
        >
          <img src={src} alt={alt} decoding="async" />
        </button>
        <div className="aw-large-photo-actions">
          <button type="button" onClick={event => { event.stopPropagation(); onReset(event); }}>RESET PHOTO</button>
          <button type="button" onClick={event => { event.stopPropagation(); onClose?.(event); }} aria-label={`Close ${honor.event} photo envelope`}>CLOSE</button>
        </div>
      </div>
    </dialog>
  );
}

const EnvelopeReveal = forwardRef<EnvelopeRevealHandle, EnvelopeRevealProps>(function EnvelopeReveal({
  honor,
  paths,
  isOpen,
  onToggle,
  onClose,
  envelopePlacement,
  panelId,
}, ref) {
  const slotCount = Math.max(3, paths.length);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [shufflePhase, setShufflePhase] = useState<ShufflePhase>("idle");
  const [isRevealing, setIsRevealing] = useState(isOpen);
  const [isZoomed, setIsZoomed] = useState(false);
  const shuffleTimerRef = useRef<number | undefined>(undefined);
  const revealTimerRef = useRef<number | undefined>(undefined);
  const focusTimerRef = useRef<number | undefined>(undefined);
  const zoomButtonRef = useRef<HTMLButtonElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const nativeZoomDialogRef = useRef<HTMLDialogElement | null>(null);
  const largePhotoButtonRef = useRef<HTMLButtonElement | null>(null);
  const resolvedPanelId = panelId || `aw-panel-${honor.id}`;
  const order = useMemo(() => photoStackIndices(slotCount, photoIndex), [photoIndex, slotCount]);
  const frontPath = paths[photoIndex]?.trim();
  const canZoom = isOpen && !isRevealing && shufflePhase === "idle" && Boolean(frontPath);

  useEffect(() => {
    setPhotoIndex(0);
    setShufflePhase("idle");
    setIsZoomed(false);
    const shouldReveal = isOpen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsRevealing(shouldReveal);
    if (shouldReveal) revealTimerRef.current = window.setTimeout(() => setIsRevealing(false), 1400);
    return () => {
      if (shuffleTimerRef.current !== undefined) window.clearTimeout(shuffleTimerRef.current);
      if (revealTimerRef.current !== undefined) window.clearTimeout(revealTimerRef.current);
      if (focusTimerRef.current !== undefined) window.clearTimeout(focusTimerRef.current);
    };
  }, [honor.id, isOpen]);

  useEffect(() => {
    if (!canZoom && isZoomed) setIsZoomed(false);
  }, [canZoom, isZoomed]);

  useEffect(() => {
    const dialog = nativeZoomDialogRef.current;
    if (!dialog) return;
    if (!isZoomed || !canZoom) {
      if (dialog.open) dialog.close();
      return;
    }
    const releaseScroll = lockAchievementScroll();
    if (!dialog.open) dialog.showModal();
    const frame = requestAnimationFrame(() => largePhotoButtonRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(frame);
      if (dialog.open) dialog.close();
      releaseScroll();
    };
  }, [canZoom, isZoomed]);

  useEffect(() => {
    if (envelopePlacement !== "inline" || !isOpen) return;
    function handleInlineKeyDown(event: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        toggleZoom();
        return;
      }
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (isZoomed) resetZoom();
      else onClose?.();
    }
    document.addEventListener("keydown", handleInlineKeyDown);
    return () => {
      document.removeEventListener("keydown", handleInlineKeyDown);
    };
  }, [canZoom, envelopePlacement, isOpen, isZoomed, onClose]);

  function resetZoom() {
    setIsZoomed(false);
    focusZoom();
  }

  function focusZoom() {
    if (!canZoom) return;
    if (focusTimerRef.current !== undefined) window.clearTimeout(focusTimerRef.current);
    focusTimerRef.current = window.setTimeout(() => {
      const button = zoomButtonRef.current;
      if (button && !button.hidden && !button.disabled) button.focus({ preventScroll: true });
    }, 0);
  }

  function toggleZoom() {
    if (!canZoom) return;
    setIsZoomed(current => !current);
  }

  useImperativeHandle(ref, () => ({
    isZoomed: () => isZoomed,
    resetZoom,
    toggleZoom,
    focusZoom,
  }), [isZoomed, canZoom]);

  function shuffleBy(direction: number) {
    if (shufflePhase !== "idle") return;
    if (revealTimerRef.current !== undefined) window.clearTimeout(revealTimerRef.current);
    setIsRevealing(false);
    setIsZoomed(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhotoIndex(current => (current + direction + slotCount) % slotCount);
      return;
    }
    setShufflePhase("moving");
    shuffleTimerRef.current = window.setTimeout(() => {
      setPhotoIndex(current => (current + direction + slotCount) % slotCount);
      setShufflePhase("settling");
      shuffleTimerRef.current = window.setTimeout(() => setShufflePhase("idle"), 360);
    }, 320);
  }

  function handleSceneClick(event: MouseEvent<HTMLButtonElement>) {
    if (isOpen) {
      // The scene remains the single-click shuffle target. A zoomed photo first
      // returns to its normal stack pose, then advances the same shuffle loop.
      shuffleBy(1);
      return;
    }
    onToggle(event);
  }

  const sceneState = [
    "aw-envelope-wrap",
    isOpen ? "is-open" : "",
    isRevealing ? "is-revealing" : "",
    shufflePhase === "moving" ? "is-shuffling" : "",
    shufflePhase === "settling" ? "is-settling" : "",
    isZoomed ? "is-zoomed" : "",
  ].filter(Boolean).join(" ");

  function handleLargePhotoClick() {
    resetZoom();
    shuffleBy(1);
  }

  return (
    <div
      className={sceneState}
      ref={wrapRef}
      id={envelopePlacement === "inline" ? panelId : undefined}
      data-photo-count={slotCount}
      data-front-index={photoIndex}
      data-shuffle-phase={shufflePhase}
      data-zoomed={isZoomed}
      data-envelope-placement={envelopePlacement}
    >
      <button
        className="aw-envelope-scene"
        type="button"
        onClick={handleSceneClick}
        aria-expanded={isOpen}
        aria-controls={resolvedPanelId}
        aria-busy={shufflePhase !== "idle"}
        aria-label={isOpen ? `Shuffle photos for ${honor.event}` : `Open envelope for ${honor.event}`}
      >
        <span className="aw-envelope-photo aw-photo-stack" aria-hidden={!isOpen}>
          {order.map((slotIndex, depth) => {
            const path = paths[slotIndex]?.trim();
            const pose = photoStackPose(depth, slotCount);
            const style = {
              "--aw-stack-x": `${pose.x}%`,
              "--aw-stack-y": `${pose.y}%`,
              "--aw-stack-rotation": `${pose.rotation}deg`,
              "--aw-stack-depth": depth,
              "--aw-reveal-delay": `${Math.min(depth, 6) * 18}ms`,
              zIndex: pose.zIndex,
            } as CSSProperties;
            return (
              <span
                className="aw-photo-card"
                data-depth={depth}
                data-photo-index={slotIndex}
                data-stack-depth={depth}
                data-slot={slotIndex}
                key={`photo-slot-${slotIndex}-${path || "empty"}`}
                style={style}
              >
                {path ? (
                  <img
                    src={mediaSource(path)}
                    alt={`${honor.event} photograph ${slotIndex + 1} of ${slotCount}`}
                    decoding="async"
                  />
                ) : (
                  <span className="aw-empty-photo">
                    <span className="aw-photo-empty-mark" aria-hidden="true">—</span>
                    <span>PHOTO NOT ADDED YET</span>
                    <small>SLOT {String(slotIndex + 1).padStart(2, "0")}</small>
                  </span>
                )}
              </span>
            );
          })}
        </span>
        <span className="aw-envelope-paper" aria-hidden="true">
          <span className="aw-envelope-pocket" />
          <span className="aw-envelope-flap" />
          <span className="aw-envelope-seal">✦</span>
        </span>
        <span className="aw-envelope-cta">{isOpen ? "SHUFFLE PHOTOS" : "OPEN ENVELOPE"}</span>
      </button>

      <div className="aw-photo-nav" aria-label={`${honor.event} photo navigation`} aria-hidden={!isOpen}>
        <button type="button" onClick={() => shuffleBy(-1)} aria-label="Show previous photo" disabled={!isOpen || shufflePhase !== "idle"}>PREV</button>
        <span aria-live="polite">{String(photoIndex + 1).padStart(2, "0")} / {String(slotCount).padStart(2, "0")}</span>
        <button type="button" onClick={() => shuffleBy(1)} aria-label="Show next photo" disabled={!isOpen || shufflePhase !== "idle"}>NEXT</button>
        <button
          className="aw-zoom-button"
          ref={zoomButtonRef}
          type="button"
          onClick={event => {
            event.stopPropagation();
            toggleZoom();
          }}
          aria-label={isZoomed ? "Reset photo" : "Zoom photo"}
          aria-pressed={isZoomed}
          aria-keyshortcuts="Z"
          data-aw-zoom-control="true"
          hidden={!canZoom}
          disabled={!canZoom}
        >
          {isZoomed ? "RESET" : "ZOOM"}
        </button>
      </div>

      {isZoomed && frontPath && (
        <PhotoZoomDialog
          dialogRef={nativeZoomDialogRef}
          imageButtonRef={largePhotoButtonRef}
          honor={honor}
          src={mediaSource(frontPath)}
          alt={`${honor.event} enlarged photograph ${photoIndex + 1} of ${slotCount}`}
          onPhotoClick={handleLargePhotoClick}
          onReset={resetZoom}
          onClose={onClose}
        />
      )}
    </div>
  );
});

function HonorMeta({ honor }: { honor: HonorWithId }) {
  return (
    <>
      <span className="aw-rank">{honorLabel(honor)}</span>
      <span className="aw-date">{displayDate(honor)}</span>
    </>
  );
}

function EnvelopeDialog({
  honor,
  paths,
  onClose,
}: {
  honor: HonorWithId;
  paths: string[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const envelopeRef = useRef<EnvelopeRevealHandle | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const releaseScroll = lockAchievementScroll();
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      releaseScroll();
    };
  }, []);

  return (
    <dialog
      className="aw-archive-dialog"
      id={`aw-panel-${honor.id}`}
      ref={dialogRef}
      aria-label={`${honor.event} photo envelope`}
      tabIndex={-1}
      onKeyDown={event => {
        if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === "z") {
          event.preventDefault();
          envelopeRef.current?.toggleZoom();
          return;
        }
        if (event.key !== "Tab") return;
        const dialog = event.currentTarget;
        const focusSelector = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const controls = Array.from(dialog.querySelectorAll<HTMLElement>(
          focusSelector,
        )).filter(control => !control.hidden && control.getClientRects().length > 0 && getComputedStyle(control).visibility !== "hidden" && getComputedStyle(control).display !== "none");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first) {
          event.preventDefault();
          dialog.focus();
        } else if (!controls.includes(document.activeElement as HTMLElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
          event.preventDefault();
          first.focus();
        }
      }}
      onCancel={event => {
        if (envelopeRef.current?.isZoomed()) {
          event.preventDefault();
          envelopeRef.current.resetZoom();
          return;
        }
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="aw-dialog-card">
        <button className="aw-dialog-close" type="button" onClick={onClose} aria-label={`Close ${honor.event} photo envelope`}>
          <span aria-hidden="true">×</span>
        </button>
        <div className="aw-dialog-halo" aria-hidden="true" />
          <EnvelopeReveal
            ref={envelopeRef}
            honor={honor}
            paths={paths}
            isOpen={isEnvelopeOpen}
            onToggle={() => setIsEnvelopeOpen(true)}
            onClose={onClose}
            envelopePlacement="popup"
          />
      </div>
    </dialog>
  );
}

export default function Awards() {
  const media = usePortfolioMedia();
  const mediaById = media.achievements || {};
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const latestTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastSelectedIdRef = useRef<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [latestEnvelopeOpen, setLatestEnvelopeOpen] = useState(false);

  const records = useMemo<HonorWithId[]>(
    () => (honors as HonorRecord[]).map((honor, index) => ({
      ...honor,
      id: honor.id || `${slugify(honor.event)}-${index}`,
    })),
    [],
  );

  const latest = records.find(honor => honor.latest) || records[0];
  const podium = useMemo(() => {
    if (!latest) return [];
    const remaining = records.filter(honor => honor.id !== latest.id);
    const preferred = remaining
      .filter(isFirstOrSecond)
      .sort((a, b) => (rankWeight[a.rank] ?? 9) - (rankWeight[b.rank] ?? 9));
    return [...preferred, ...remaining.filter(honor => !preferred.includes(honor))].slice(0, 2);
  }, [latest, records]);
  const podiumIds = new Set([latest?.id, ...podium.map(honor => honor.id)]);
  const archive = records.filter(honor => !podiumIds.has(honor.id));
  const selected = selectedId ? records.find(honor => honor.id === selectedId) : undefined;

  useEffect(() => {
    if (selectedId) {
      lastSelectedIdRef.current = selectedId;
      return;
    }
    if (lastSelectedIdRef.current) {
      const trigger = triggerRef.current;
      requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
      lastSelectedIdRef.current = null;
      triggerRef.current = null;
    }
  }, [selectedId]);

  function openAward(honor: HonorWithId, event: MouseEvent<HTMLButtonElement>) {
    if (honor.id === latest?.id) {
      latestTriggerRef.current = event.currentTarget;
      setLatestEnvelopeOpen(current => !current);
      return;
    }
    if (selectedId !== honor.id) triggerRef.current = event.currentTarget;
    setSelectedId(current => current === honor.id ? null : honor.id);
  }

  function closeAward() {
    setSelectedId(null);
  }

  function closeLatestEnvelope() {
    setLatestEnvelopeOpen(false);
    requestAnimationFrame(() => latestTriggerRef.current?.focus({ preventScroll: true }));
  }

  if (!latest) return null;

  return (
    <section id="awards" className="aw-awards" aria-labelledby="aw-heading">
      <div className="st-section-head">
        <span className="st-eyebrow">PODIUM / RESULTS ALONG THE WAY</span>
        <span className="st-eyebrow">COMPETITIONS · SELECTED RECORD</span>
      </div>

      <div className="aw-introduction">
        <div>
          <span className="st-eyebrow aw-kicker">A SMALL ARCHIVE OF BIG DAYS</span>
          <h2 id="aw-heading">Podium<br /><em>of fame.</em></h2>
        </div>
        <p className="aw-intro-copy">A few rooms, teams, and late nights where an idea became something people could point to.</p>
      </div>

      <article className="aw-feature" aria-labelledby="aw-feature-title">
        <div className="aw-feature-index" aria-hidden="true">#01</div>
        <div className="aw-feature-copy">
          <span className="aw-latest-label">LATEST WIN · {displayDate(latest)}</span>
          <h3 id="aw-feature-title">{latest.event}</h3>
          <p className="aw-feature-rank">{honorLabel(latest)}</p>
          {latest.detail && <p className="aw-feature-detail">{latest.detail}</p>}
          <button
            className="aw-open-button"
            type="button"
            onClick={event => openAward(latest, event)}
            aria-expanded={latestEnvelopeOpen}
            aria-controls={`aw-panel-${latest.id}`}
          >
            {latestEnvelopeOpen ? "CLOSE ENVELOPE" : "OPEN ENVELOPE"} <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="aw-feature-note">
          <span className="st-eyebrow">THE NEWEST MARK</span>
          <p>One more result to carry forward. The record stays specific; the photo archive can grow with it.</p>
          <EnvelopeReveal
            honor={latest}
            paths={mediaById[latest.id] || []}
            isOpen={latestEnvelopeOpen}
            onToggle={event => openAward(latest, event)}
            onClose={closeLatestEnvelope}
            envelopePlacement="inline"
            panelId={`aw-panel-${latest.id}`}
          />
        </div>
      </article>

      {podium.length > 0 && (
        <>
          <div className="aw-podium" aria-label="Selected first and second place records">
            {podium.map((honor, index) => (
              <button
                className={`aw-podium-card aw-podium-${index + 2}`}
                type="button"
                key={honor.id}
                onClick={event => openAward(honor, event)}
                aria-expanded={selected?.id === honor.id}
                aria-controls={`aw-panel-${honor.id}`}
              >
                <span className="aw-podium-step" aria-hidden="true">0{index + 2}</span>
                <span className="aw-podium-rank">{honorLabel(honor)}</span>
                <strong>{honor.event}</strong>
                {honor.detail && <small>{honor.detail}</small>}
                <span className="aw-card-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </>
      )}

      {archive.length > 0 && (
        <details className="aw-archive">
          <summary>
            <span><span className="st-eyebrow">THE REST OF THE RECORD</span><strong>{archive.length} more {archive.length === 1 ? "honor" : "honors"}</strong></span>
            <span className="aw-archive-toggle" aria-hidden="true">VIEW ARCHIVE +</span>
          </summary>
          <ol className="aw-archive-list">
            {archive.map(honor => (
              <li key={honor.id}>
                <button
                  type="button"
                  onClick={event => openAward(honor, event)}
                  aria-expanded={selected?.id === honor.id}
                  aria-controls={`aw-panel-${honor.id}`}
                >
                  <span className="aw-archive-number">{String(records.indexOf(honor) + 1).padStart(2, "0")}</span>
                  <span className="aw-archive-name"><strong>{honor.event}</strong>{honor.detail && <small>{honor.detail}</small>}</span>
                  <HonorMeta honor={honor} />
                  <span className="aw-card-arrow" aria-hidden="true">↗</span>
                </button>
              </li>
            ))}
          </ol>
        </details>
      )}

      {selected && (
        <EnvelopeDialog
          honor={selected}
          paths={mediaById[selected.id] || []}
          onClose={closeAward}
        />
      )}

      <footer className="aw-count-footer" aria-label="Competition placement totals">
        <div className="aw-count-heading"><span className="st-eyebrow">THE RECORD / BY THE NUMBERS</span><span className="st-eyebrow">{records.length} HONORS & COUNTING</span></div>
        <dl className="aw-counts">
          {[{ rank: "1st", label: "FIRST PLACE" }, { rank: "2nd", label: "SECOND PLACE" }, { rank: "3rd", label: "THIRD PLACE" }, { rank: "Top 5", label: "TOP 5 FINISH" }].map(item => <div className="aw-count-stat" key={item.rank} data-rank={item.rank}>
            <dt><span className="aw-count-rank">{item.rank}</span><span>{item.label}</span></dt>
            <dd>{String(honorCounts[item.rank] || 0).padStart(2, "0")}</dd>
          </div>)}
        </dl>
        {!!honorCounts.Winner && <p className="aw-count-note"><span>+ {String(honorCounts.Winner).padStart(2, "0")} WINNER</span> Latest ATME Mysuru victory, listed separately from the numbered placements.</p>}
      </footer>
    </section>
  );
}
