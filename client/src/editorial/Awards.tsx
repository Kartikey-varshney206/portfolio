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

function MediaUrl({ path }: { path: string }) {
  const value = path.trim();
  const src = /^(?:https?:)?\/\//.test(value)
    ? value
    : `${import.meta.env.BASE_URL}${value.replace(/^\/+/, "")}`;
  return <img src={src} alt="" loading="lazy" />;
}

function PhotoSlots({ honor, paths }: { honor: HonorWithId; paths: string[] }) {
  const slotCount = Math.max(3, paths.length);
  return (
    <div className="aw-photo-grid" aria-label={`${honor.event} photos`}>
      {Array.from({ length: slotCount }, (_, index) => {
        const path = paths[index];
        return path ? (
          <a
            className={`aw-photo aw-photo-${(index % 3) + 1}`}
            href={/^(?:https?:)?\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open original photo ${index + 1} from ${honor.event} in a new tab`}
            key={`${path}-${index}`}
          >
            <MediaUrl path={path} />
            <span className="aw-photo-open" aria-hidden="true">OPEN ORIGINAL ↗</span>
          </a>
        ) : (
          <div className={`aw-photo aw-photo-empty aw-photo-${(index % 3) + 1}`} key={`empty-${index}`}>
            <span className="aw-photo-empty-mark" aria-hidden="true">—</span>
            <span>PHOTO NOT ADDED YET</span>
            <small>Slot {String(index + 1).padStart(2, "0")}</small>
          </div>
        );
      })}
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

export default function Awards() {
  const media = usePortfolioMedia();
  const mediaById = media.achievements || {};
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const scrollYRef = useRef(0);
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selected) return;

    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    scrollYRef.current = window.scrollY;
    const body = document.body;
    const previous = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollYRef.current}px`;
    body.style.width = "100%";
    if (!dialog.open) dialog.showModal();
    requestAnimationFrame(() => dialog.querySelector<HTMLButtonElement>(".aw-dialog-close")?.focus());

    return () => {
      if (dialog.open) dialog.close();
      body.style.overflow = previous.overflow;
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      window.scrollTo({ top: scrollYRef.current, behavior: "instant" });
      triggerRef.current?.focus({ preventScroll: true });
      triggerRef.current = null;
    };
  }, [selected]);

  function openAward(honor: HonorWithId, event: MouseEvent<HTMLElement>) {
    triggerRef.current = event.currentTarget;
    setSelectedId(honor.id);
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
          <button className="aw-open-button" type="button" onClick={event => openAward(latest, event)} aria-haspopup="dialog">
            OPEN RECORD <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="aw-feature-note">
          <span className="st-eyebrow">THE NEWEST MARK</span>
          <p>One more result to carry forward. The record stays specific; the photo archive can grow with it.</p>
        </div>
      </article>

      {podium.length > 0 && (
        <div className="aw-podium" aria-label="Selected first and second place records">
          {podium.map((honor, index) => (
            <button
              className={`aw-podium-card aw-podium-${index + 2}`}
              type="button"
              key={honor.id}
              onClick={event => openAward(honor, event)}
              aria-haspopup="dialog"
            >
              <span className="aw-podium-step" aria-hidden="true">0{index + 2}</span>
              <span className="aw-podium-rank">{honorLabel(honor)}</span>
              <strong>{honor.event}</strong>
              {honor.detail && <small>{honor.detail}</small>}
              <span className="aw-card-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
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
                <button type="button" onClick={event => openAward(honor, event)} aria-haspopup="dialog">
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

      <dialog
        className="aw-dialog"
        ref={dialogRef}
        aria-labelledby="aw-dialog-title"
        aria-describedby="aw-dialog-description"
        onCancel={event => { event.preventDefault(); closeAward(); }}
        onClick={event => { if (event.target === event.currentTarget) closeAward(); }}
      >
        {selected && (
          <div className="aw-dialog-paper">
            <div className="aw-dialog-head">
              <div>
                <span className="st-eyebrow">{honorLabel(selected)} · {displayDate(selected)}</span>
                <h2 id="aw-dialog-title">{selected.event}</h2>
                <p id="aw-dialog-description">{selected.detail || "Competition record and original-quality photo archive."}</p>
              </div>
              <button className="aw-dialog-close" type="button" onClick={closeAward} aria-label="Close award record">CLOSE <span aria-hidden="true">×</span></button>
            </div>
            <PhotoSlots honor={selected} paths={mediaById[selected.id] || []} />
            <p className="aw-dialog-footnote">Click a photo to open the original file in a new tab. Empty slots are intentionally left open for the archive.</p>
          </div>
        )}
      </dialog>
    </section>
  );
}
