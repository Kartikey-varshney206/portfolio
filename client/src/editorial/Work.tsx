import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePortfolioShell } from "../cli/shell";
import "./work.css";

import { projects, github, getReview, isPinned, projectNumber, byReadmeEvidence, type Project } from "../data/projects";

const domains = ["All", ...Array.from(new Set(projects.map(project => project.domain)))] as const;
const rubric = "README evidence only: user / problem 2, technical design 3, reproducibility 3, validation evidence 2. Not an independent code or performance assessment.";
const unratedReason = "No README review is available; this project has not been rated.";

function LanguageBreakdown({ project }: { project: Project }) {
  const total = Object.values(project.languages).reduce((sum, bytes) => sum + bytes, 0);
  if (total <= 0) return <p className="wrk-source-note">Repository language data is not available.</p>;
  return (
    <ul className="wrk-languages">
      {Object.entries(project.languages).map(([language, bytes]) => (
        <li key={language}>
          <span>{language}</span><span>{((bytes / total) * 100).toFixed(1)}%</span>
          <span className="wrk-language-track" aria-hidden="true"><span style={{ width: `${(bytes / total) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

function ReviewDetails({ project }: { project: Project }) {
  const review = getReview(project);
  return <div className="wrk-dossier-block wrk-review">
    <h3>05 / README evidence review</h3>
    <p className="wrk-review-total">README score <strong>{review ? `${review.score} / 10` : "n/a"}</strong></p>
    <p>{review?.why || unratedReason}</p>
    {review && <>
      <dl className="wrk-review-components">
        <div><dt>User / problem</dt><dd>{review.userValue} / 2</dd></div>
        <div><dt>Technical design</dt><dd>{review.design} / 3</dd></div>
        <div><dt>Reproducibility</dt><dd>{review.reproduce} / 3</dd></div>
        <div><dt>Validation evidence</dt><dd>{review.validation} / 2</dd></div>
      </dl>
      {review.limit && <p className="wrk-review-limit"><strong>Evidence limit:</strong> {review.limit}</p>}
    </>}
    <p className="wrk-source-note">{rubric} {isPinned(project) ? "Featured by portfolio choice, not by score." : "Archive position follows the README evidence ranking after the featured picks."}</p>
    {review?.source && <a className="wrk-text-link" href={review.source} target="_blank" rel="noopener noreferrer">Read the source README ↗<span className="wrk-sr-only"> (opens in a new tab)</span></a>}
  </div>;
}

export default function Work() {
  const { selectProject, launchCli } = usePortfolioShell();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [filter, setFilter] = useState<string>("All");
  const [sort, setSort] = useState("archive");
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();
  const featured = projects.filter(isPinned);
  const visible = projects.filter(project => filter === "All" || project.domain === filter);
  if (sort === "score") visible.sort(byReadmeEvidence);

  useEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  function openProject(project: Project, event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    selectProject(project.repo);
    setSelected(project);
  }
  function closeProject(restoreFocus = true) {
    if (!restoreFocus) triggerRef.current = null;
    dialogRef.current?.close();
    setSelected(null);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }
  function backdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject();
  }

  return (
    <section className="wrk-section" id="work" aria-labelledby="wrk-heading">
      <div className="wrk-heading-row">
        <div className="wrk-heading-lockup"><span className="wrk-section-index">02 /</span><h2 id="wrk-heading">Selected work</h2></div>
        <button className="wrk-archive-toggle" aria-expanded={archiveOpen} aria-controls="wrk-archive" onClick={() => setArchiveOpen(open => !open)}>
          {archiveOpen ? "Close project archive" : `View all ${projects.length} projects`}<span aria-hidden="true">{archiveOpen ? "−" : "↗"}</span>
        </button>
      </div>
      <div className="wrk-covers">
        {featured.map(project => (
          <article className={`wrk-project wrk-world-${project.world}`} key={project.repo}>
            <button className="wrk-cover" aria-label={`Explore ${project.name}${project.repo === "CampusConnect" ? ", a forked project" : ""}`} onClick={event => openProject(project, event)}>
              {project.image && <img className="wrk-cover-image" src={`${import.meta.env.BASE_URL}${project.image.replace(/^\/+/, "")}`} alt="" loading="lazy" decoding="async" />}
              <span className="wrk-cover-wash" aria-hidden="true" />
              <span className="wrk-cover-top"><span>{project.domain}</span><span aria-hidden="true">KV / {projectNumber(project)}</span></span>
              <span className="wrk-cover-title">{project.name.includes(" ") ? <>{project.name.split(" ")[0]}<br />{project.name.split(" ").slice(1).join(" ")}</> : project.name}</span>
              <span className="wrk-cover-caption">{project.note}</span>
              <span className="wrk-cover-open" aria-hidden="true">↗</span>
            </button>
            <div className="wrk-project-meta">
              <span className="wrk-serial" aria-hidden="true">{projectNumber(project)}</span>
              <div><h3>{project.name}</h3><p>{project.domain}{project.medium ? ` / ${project.medium}` : ""}</p>{project.repo === "CampusConnect" && <p className="wrk-fork-note">Fork of k-anupam-sharma/CampusConnect</p>}</div>
              <span className="wrk-meta-arrow" aria-hidden="true">↗</span>
            </div>
          </article>
        ))}
      </div>
      <div className="wrk-footnote"><span>The first three are featured picks, not the highest-scoring projects.</span><span>{String(featured.length).padStart(2, "0")} featured / {projects.length} in the archive</span></div>
      <div id="wrk-archive" hidden={!archiveOpen}>
        {archiveOpen && <motion.div className="wrk-archive" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <div className="wrk-archive-header"><h3>The project archive</h3><span className="wrk-micro">Concepts, experiments & collaborative work</span></div>
          <p className="wrk-ranking-note">Archive order: three featured picks first; the remaining projects ranked by README evidence. {rubric}</p>
          <div className="wrk-archive-controls">
            <div className="wrk-filters" role="group" aria-label="Filter projects by domain">
              {domains.map(domain => <button key={domain} className="wrk-filter" aria-pressed={filter === domain} onClick={() => setFilter(domain)}>{domain}</button>)}
            </div>
            <label className="wrk-sort">Sort projects<select value={sort} onChange={event => setSort(event.target.value)}><option value="archive">Archive order</option><option value="score">Highest README score</option></select></label>
          </div>
          <p className="wrk-result-count" role="status">{visible.length} {visible.length === 1 ? "project" : "projects"}{filter !== "All" ? ` / ${filter}` : " / All domains"} / {sort === "archive" ? "Archive order" : "Highest README score"}</p>
          <div className="wrk-archive-list">
            {visible.map(project => {
              const review = getReview(project);
              return <article className="wrk-archive-entry" key={project.repo}>
                <button className="wrk-archive-item" onClick={event => openProject(project, event)}>
                  <span className="wrk-archive-number" aria-label={`Project ${projectNumber(project)}`}>{projectNumber(project)}</span>
                  <span className="wrk-archive-name">{project.name}<span>{project.note}</span><span className="wrk-archive-rationale">{review?.why || unratedReason}</span></span>
                  <span className="wrk-archive-summary"><span className="wrk-archive-domain">{project.domain}</span><span className="wrk-archive-score">README {review ? `${review.score} / 10` : "n/a"}</span>{isPinned(project) && <span className="wrk-pinned-label">Featured pick</span>}</span>
                  <span className="wrk-archive-arrow" aria-hidden="true">↗</span>
                </button>
                {review?.source && <a className="wrk-archive-source" href={review.source} target="_blank" rel="noopener noreferrer">Source README<span className="wrk-sr-only"> for {project.name} (opens in a new tab)</span> ↗</a>}
              </article>;
            })}
          </div>
        </motion.div>}
      </div>
      <dialog ref={dialogRef} className="wrk-dialog" aria-labelledby="wrk-dialog-title" aria-describedby="wrk-dialog-concept"
        onCancel={event => { event.preventDefault(); closeProject(); }} onClick={backdropClick} onClose={() => { if (selected) { setSelected(null); requestAnimationFrame(() => triggerRef.current?.focus()); } }}>
        {selected && <div className="wrk-dialog-inner">
          <div className="wrk-dialog-top"><span className="wrk-micro">Project dossier / {projectNumber(selected)}{isPinned(selected) ? " / Featured pick" : ""}</span><button autoFocus className="wrk-close" onClick={() => closeProject()} aria-label="Close project details">Close <span aria-hidden="true">×</span></button></div>
          <span className="wrk-dialog-domain">{selected.domain}{selected.medium ? ` / ${selected.medium}` : ""}</span>
          <h2 id="wrk-dialog-title">{selected.name}</h2>
          <p className="wrk-dialog-note">{selected.note}</p>
          <div className="wrk-dossier-block"><h3>01 / Concept</h3><p id="wrk-dialog-concept">{selected.concept}</p></div>
          <div className="wrk-dossier-block"><h3>02 / Stack</h3><ul className="wrk-stack">{selected.stack.map(item => <li key={item}>{item}</li>)}</ul></div>
          <div className="wrk-dossier-block"><h3>03 / Simplified pipeline</h3><ol className="wrk-pipeline">{selected.pipeline.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol></div>
          <div className="wrk-dossier-block"><h3>04 / Repository languages</h3><LanguageBreakdown project={selected} /><p className="wrk-source-note">Share of GitHub-reported source bytes; rounded independently. Not a measure of effort or model usage.</p></div>
          <ReviewDetails project={selected} />
          {selected.credit && <div className="wrk-dossier-block"><h3>06 / Credits & provenance</h3><p>{selected.credit}</p>{selected.repo === "CampusConnect" && <a className="wrk-text-link" href="https://github.com/k-anupam-sharma/CampusConnect" target="_blank" rel="noopener noreferrer">Original repository ↗<span className="wrk-sr-only"> (opens in a new tab)</span></a>}</div>}
          <div className="wrk-cli-handoff">
            <span className="wrk-micro">Continue with this project selected</span>
            <button type="button" onClick={() => {
              closeProject(false);
              launchCli(selected.repo);
            }}><span aria-hidden="true">&gt;_</span> Explore in CLI <span aria-hidden="true">↘</span></button>
          </div>
          <div className="wrk-dialog-bottom"><span className="wrk-source-note">Project details follow the repository README.<br />Performance and public deployment are not independently verified.</span><a className="wrk-github" href={github(selected)} target="_blank" rel="noopener noreferrer">View on GitHub <span aria-hidden="true">↗</span><span className="wrk-sr-only"> (opens in a new tab)</span></a></div>
        </div>}
      </dialog>
    </section>
  );
}
