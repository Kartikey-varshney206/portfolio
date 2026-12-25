import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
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

function EnvelopeReveal({
  honor,
  paths,
  isOpen,
  onToggle,
  onClose,
}: {
  honor: HonorWithId;
  paths: string[];
  isOpen: boolean;
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
  onClose?: () => void;
}) {
  const slotCount = Math.max(3, paths.length);
  const [photoIndex, setPhotoIndex] = useState(0);
  const path = paths[photoIndex];
  const panelId = `aw-panel-${honor.id}`;

  useEffect(() => {
    if (!isOpen) setPhotoIndex(0);
  }, [honor.id, isOpen]);

  function movePhoto(direction: number) {
    setPhotoIndex(current => (current + direction + slotCount) % slotCount);
  }

  return (
    <div className={`aw-envelope-wrap${isOpen ? " is-open" : ""}`}>
      <button
        className="aw-envelope-scene"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`${isOpen ? "Close" : "Open"} envelope for ${honor.event}`}
      >
        <span className="aw-envelope-photo" aria-hidden={!isOpen}>
          {path ? (
            <img
              src={mediaSource(path)}
              alt={`${honor.event} photograph ${photoIndex + 1} of ${slotCount}`}
              loading={photoIndex === 0 ? "eager" : "lazy"}
            />
          ) : (
            <span className="aw-empty-photo">
              <span className="aw-photo-empty-mark" aria-hidden="true">—</span>
              <span>PHOTO NOT ADDED YET</span>
              <small>SLOT {String(photoIndex + 1).padStart(2, "0")}</small>
            </span>
          )}
        </span>
        <span className="aw-envelope-paper" aria-hidden="true">
          <span className="aw-envelope-pocket" />
          <span className="aw-envelope-flap" />
          <span className="aw-envelope-seal">✦</span>
        </span>
        <span className="aw-envelope-cta">{isOpen ? "CLOSE ENVELOPE" : "OPEN ENVELOPE"}</span>
      </button>

      <div className="aw-photo-nav" aria-label={`${honor.event} photo navigation`} aria-hidden={!isOpen}>
        <button type="button" onClick={() => movePhoto(-1)} aria-label="Show previous photo" disabled={!isOpen}>PREV</button>
        <span aria-live="polite">{String(photoIndex + 1).padStart(2, "0")} / {String(slotCount).padStart(2, "0")}</span>
        <button type="button" onClick={() => movePhoto(1)} aria-label="Show next photo" disabled={!isOpen}>NEXT</button>
      </div>
      {onClose && (
        <button className="aw-inline-close" type="button" onClick={onClose}>
          CLOSE ENVELOPE <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}

function HonorMeta({ honor }: { honor: HonorWithId }) {
  return (
    <>
      <span className="aw-rank">{honorLabel(honor)}</span>
      <span className="aw-date">{displayDate(honor)}</span>
    </>
  );
}

function AwardPanel({
  honor,
  paths,
  onToggle,
  onClose,
}: {
  honor: HonorWithId;
  paths: string[];
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
  onClose: () => void;
}) {
  return (
    <section className="aw-inline-panel" id={`aw-panel-${honor.id}`} aria-label={`${honor.event} photo envelope`}>
      <div className="aw-inline-meta">
        <span className="st-eyebrow">{honorLabel(honor)} · {displayDate(honor)}</span>
        <h4>{honor.event}</h4>
        <p>{honor.detail || "A competition record, kept close to the work."}</p>
      </div>
      <EnvelopeReveal honor={honor} paths={paths} isOpen onToggle={onToggle} onClose={onClose} />
    </section>
  );
}

export default function Awards() {
  const media = usePortfolioMedia();
  const mediaById = media.achievements || {};
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const lastSelectedIdRef = useRef<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
  const selectedIsLatest = selected?.id === latest?.id;
  const selectedPodium = selected && podium.some(honor => honor.id === selected.id) ? selected : undefined;
  const selectedArchive = selected && archive.some(honor => honor.id === selected.id) ? selected : undefined;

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

  useEffect(() => {
    if (!selectedId) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedId(null);
      }
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selectedId]);

  function openAward(honor: HonorWithId, event: MouseEvent<HTMLButtonElement>) {
    if (selectedId !== honor.id) triggerRef.current = event.currentTarget;
    setSelectedId(current => current === honor.id ? null : honor.id);
  }

  function closeAward() {
    setSelectedId(null);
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
            aria-expanded={selectedIsLatest}
            aria-controls={`aw-panel-${latest.id}`}
          >
            {selectedIsLatest ? "CLOSE ENVELOPE" : "OPEN ENVELOPE"} <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="aw-feature-note" id={`aw-panel-${latest.id}`}>
          <span className="st-eyebrow">THE NEWEST MARK</span>
          <p>One more result to carry forward. The record stays specific; the photo archive can grow with it.</p>
          <EnvelopeReveal
            honor={latest}
            paths={mediaById[latest.id] || []}
            isOpen={selectedIsLatest}
            onToggle={event => openAward(latest, event)}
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
          {selectedPodium && (
            <AwardPanel
              honor={selectedPodium}
              paths={mediaById[selectedPodium.id] || []}
              onToggle={event => openAward(selectedPodium, event)}
              onClose={closeAward}
            />
          )}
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
          {selectedArchive && (
            <AwardPanel
              honor={selectedArchive}
              paths={mediaById[selectedArchive.id] || []}
              onToggle={event => openAward(selectedArchive, event)}
              onClose={closeAward}
            />
          )}
        </details>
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
