import { useState } from "react";
import { github } from "../data/projects";
import { domains, evidenceProject, skillMatches, type SkillDomain } from "./skillData";
import "./skills.css";
import TechnologySnake from "./TechnologySnake";

// Display order prioritizes computing while preserving the stable `domains` array for CLI consumers.
const displayOrder = ["ai-agents", "computer-vision", "full-stack", "android", "data", "xr", "hardware-edge"];
const displayDomains = displayOrder.map(id => domains.find(domain => domain.id === id)).filter((domain): domain is SkillDomain => Boolean(domain));

function Capability({ domain }: { domain: SkillDomain }) {
  const featured = domain.id === "ai-agents";
  const hardware = domain.id === "hardware-edge";
  return <details className={`sk-domain${featured ? " sk-domain-featured" : ""}`} id={`skill-${domain.id}`}>
    <summary>
      <span className="sk-domain-number" aria-hidden="true">{String(domains.indexOf(domain) + 1).padStart(2, "0")}</span>
      <div className="sk-domain-title">
        {featured && <span className="sk-feature-label">FEATURED / INTELLIGENT SYSTEMS</span>}
        <h3>{domain.label}</h3>
        <p>{domain.note}</p>
        <span className="sk-domain-tools">{domain.technologies.slice(0, 4).join(" · ")}</span>
        {hardware && <span className="sk-hardware-caption">Raspberry Pi 4: documented target · Arduino UNO Q: self-reported</span>}
      </div>
      <span className="sk-expand" aria-hidden="true"><span className="sk-expand-word">DETAILS</span> <span className="sk-expand-symbol">+</span></span>
    </summary>
    <div className="sk-domain-body">
      <div className="sk-practice">
        <h4 className="st-eyebrow">WHAT THE WORK INVOLVES</h4>
        <ul className="sk-capabilities">{domain.capabilities.map(item => <li key={item}>{item}</li>)}</ul>
        <h4 className="st-eyebrow">DOCUMENTED TOOLKIT</h4>
        <ul className="sk-tools" aria-label={`${domain.label} technologies`}>{domain.technologies.map(tool => <li key={tool}>{tool}</li>)}</ul>
        {domain.selfReported?.map(item => <div className="sk-self-report" key={item.technology}>
          <span className="st-eyebrow">SELF-REPORTED / SEPARATE FROM PROJECT EVIDENCE</span>
          <h4>{item.technology}</h4><p>{item.detail}</p>
        </div>)}
      </div>
      <div className="sk-evidence">
        <h4 className="st-eyebrow">PROJECT EVIDENCE / SOURCE LINKS</h4>
        <ul>{domain.projects.map(evidence => {
          const project = evidenceProject(evidence);
          if (!project) return null;
          return <li key={evidence.repo}>
            <a className="sk-project-link" href={github(project)} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source on GitHub (opens in a new tab)`}>{project.name}<span aria-hidden="true">↗</span></a>
            <p>{evidence.detail}</p>
            {project.credit && <p className="sk-credit">Attribution: {project.credit}</p>}
            {project.repo === "CampusConnect" && <a className="sk-upstream" href="https://github.com/k-anupam-sharma/CampusConnect" target="_blank" rel="noopener noreferrer">Original repository · k-anupam-sharma <span aria-hidden="true">↗</span><span className="sk-sr-only"> (opens in a new tab)</span></a>}
          </li>;
        })}</ul>
      </div>
      <p className="sk-boundary"><span className="st-eyebrow">EVIDENCE BOUNDARY</span>{domain.boundary}</p>
    </div>
  </details>;
}

export default function Skills() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("all");
  const visible = displayDomains.filter(domain => (selected === "all" || domain.id === selected) && skillMatches(domain, query));
  function reset() { setQuery(""); setSelected("all"); }

  return <section id="skills" className="sk-skills" aria-labelledby="sk-heading">
    <div className="st-section-head"><span className="st-eyebrow">05 / CAPABILITIES & EVIDENCE</span><span className="st-eyebrow">SEVEN CONNECTED DOMAINS</span></div>
    <div className="sk-introduction">
      <h2 id="sk-heading">Skills, with<br /><em>something behind them.</em></h2>
      <div className="sk-intro-note"><span className="sk-index-mark" aria-hidden="true">[ 01 ]</span><p>Intelligent systems. Vision. Native apps. Spatial interfaces. Hardware at the edge.</p><p className="sk-muted">A practical capability map, linked to documented project work—not proficiency scores. Open a domain for implementation detail, source links, and the limits of the evidence.</p></div>
    </div>
    <div className="sk-controls">
      <div className="sk-search"><label className="st-eyebrow" htmlFor="sk-search">FIND A CAPABILITY OR TOOL</label><input id="sk-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try CameraX, XR, Arduino UNO Q…" aria-controls="sk-results" aria-describedby="sk-results-count" /></div>
      <div className="sk-filter-group" role="group" aria-label="Browse skill domains">
        <button type="button" aria-pressed={selected === "all"} aria-controls="sk-results" onClick={() => { setSelected("all"); setQuery(""); }}>All domains</button>
        {displayDomains.map(domain => <button type="button" key={domain.id} aria-pressed={selected === domain.id} aria-controls="sk-results" onClick={() => { setSelected(domain.id); setQuery(""); }}>{domain.label}</button>)}
      </div>
    </div>
    <div className="sk-results-meta"><p id="sk-results-count" role="status">{visible.length} of {domains.length} domains{selected !== "all" || query ? " · filtered view" : " · computing first · hardware last"}</p>{(query || selected !== "all") && <button type="button" onClick={reset}>RESET VIEW ↗</button>}</div>
    <div id="sk-results" className="sk-results">{visible.map(domain => <Capability key={domain.id} domain={domain} />)}
      {!visible.length && <div className="sk-empty"><h3>No matching capability.</h3><p>Try a domain or a tool such as Kotlin, vision, or Raspberry Pi.</p><button type="button" onClick={reset}>Show all domains ↗</button></div>}
    </div>
    <div className="sk-footnote"><span className="st-eyebrow">READ THE EVIDENCE, NOT A RATING.</span><p>Project links describe repository-documented concepts and implementations. They do not independently verify deployment, performance, or individual authorship. Self-reported experience is labeled separately; fork credits stay attached to their evidence.</p><p className="sk-cli-hint">Also in the CLI: <code>skills XR</code> · <code>skills Arduino UNO Q</code> · <code>skills evidence</code></p></div>
    <TechnologySnake />
  </section>;
}
