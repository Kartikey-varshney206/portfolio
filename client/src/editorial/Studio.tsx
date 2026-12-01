import { useEffect, useRef, useState, type FormEvent } from "react";
import { honors, process, snapshot, studioProfile as profile, timeline } from "./studioData";
import Skills from "./Skills";
import "./studio.css";

function Count({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1000, 1);
        setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref} aria-label={String(value)}><span aria-hidden="true">{display.toString().padStart(2, "0")}</span></span>;
}

export default function Studio() {
  const root = useRef<HTMLDivElement>(null);
  const [honorsOpen, setHonorsOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [copyStatus, setCopyStatus] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const container = root.current;
    if (!container || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("st-visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    container.querySelectorAll(".st-reveal").forEach(element => observer.observe(element));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const spines = Array.from(container.querySelectorAll<HTMLElement>(".st-spine"));
    const visible = new Set<HTMLElement>();
    let frame = 0;
    function draw() {
      frame = 0;
      if (motion.matches || !visible.size) return;
      const baseline = window.innerHeight * 0.8;
      const positions = Array.from(visible, spine => {
        const bounds = spine.getBoundingClientRect();
        return [spine, Math.max(0, Math.min(1, (baseline - bounds.top) / Math.max(1, bounds.height)))] as const;
      });
      positions.forEach(([spine, progress]) => spine.style.setProperty("--spine-progress", String(progress)));
    }
    function requestDraw() {
      if (!motion.matches && visible.size && !frame) frame = requestAnimationFrame(draw);
    }
    const spineObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const spine = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(spine); else visible.delete(spine);
      }
      requestDraw();
    }, { rootMargin: "50px 0px" });
    spines.forEach(spine => spineObserver.observe(spine));
    motion.addEventListener("change", requestDraw);
    window.addEventListener("scroll", requestDraw, { passive: true });
    window.addEventListener("resize", requestDraw);
    return () => {
      observer.disconnect(); spineObserver.disconnect(); cancelAnimationFrame(frame);
      motion.removeEventListener("change", requestDraw);
      window.removeEventListener("scroll", requestDraw); window.removeEventListener("resize", requestDraw);
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("Email copied.");
    } catch { setCopyStatus("Copy unavailable. Select the email address below to copy it manually."); }
  }

  function draft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name.trim()}`);
    const body = encodeURIComponent(`Hi Kartikey,\n\n${message.trim()}\n\n${name.trim()}\nReply to: ${email.trim()}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setDraftStatus("Draft requested in your mail app. Review it there and send when you’re ready. Nothing was sent by this website.");
  }

  return <div className="st-studio" ref={root}>
    <section id="about" className="st-about" aria-labelledby="st-about-heading">
      <div className="st-section-head"><span className="st-eyebrow">03 / THE PERSON BEHIND THE PROJECTS</span><span className="st-eyebrow">BENGALURU, INDIA</span></div>
      <div className="st-about-grid">
        <div className="st-education">
          <span className="st-eyebrow">01 / FOUNDATION</span><h2 id="st-about-heading">Education<br />& context.</h2>
          <p className="st-intro">Computer science in the classroom.<br />Curiosity everywhere else.</p>
          <div className="st-timeline st-spine">{timeline.map((item, index) => <details className={`st-timeline-item st-reveal st-motion-${index % 3}`} key={item.title}>
            <summary><span className="st-eyebrow">{item.date}</span><span className="st-timeline-title">{item.title}<span aria-hidden="true">+</span></span><span className="st-timeline-subtitle">{item.subtitle}</span></summary><p>{item.detail}</p>
          </details>)}</div>
        </div>
        <div className="st-process"><span className="st-eyebrow">02 / METHOD</span><h2>How I<br />build.</h2><p className="st-intro">A practical loop.<br />Not a straight line.</p>
          <ol className="st-process-list st-spine">{process.map((step, index) => <li className={`st-reveal st-motion-${index % 3}`} key={step.title}><span className="st-step-number">0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
          <div className="st-metrics"><span className="st-eyebrow">REPOSITORY FIELD NOTES</span><div className="st-metric-row"><strong><Count value={snapshot.repositories} /></strong><span>repositories<br />in this GitHub sample</span></div><div className="st-metric-row"><strong><Count value={snapshot.languageCategories} /></strong><span>language categories<br />including markup & tooling</span></div><div className="st-metric-row"><strong><Count value={snapshot.kotlinRepositories} /></strong><span>repositories<br />containing Kotlin</span></div><p className="st-fine">December 2026 sample of public repositories, including forks.</p><a className="st-text-link" href={profile.socials.github} target="_blank" rel="noopener noreferrer">Explore the source ↗</a></div>
        </div>
        <aside className="st-signature"><span className="st-eyebrow">03 / A PERSONAL OPERATING SYSTEM</span><blockquote>Build.<br />Break.<br />Learn.<br /><em>Repeat.</em></blockquote><div className="st-signature-bottom"><span className="st-signature-name">Kartikey<br />Varshney</span><p>Ideas are a starting point.<br />Making is the interesting part.</p><span className="st-eyebrow">CURIOSITY → CODE → SOMETHING REAL</span></div></aside>
      </div>
    </section>
    <Skills />
    <section id="awards" className="st-awards" aria-labelledby="st-awards-heading">
      <div className="st-section-head"><span className="st-eyebrow" id="st-awards-heading">05 / A FEW RESULTS ALONG THE WAY</span><span className="st-eyebrow">COMPETITIONS · 2026</span></div>
      <div className="st-achievement-strip">{[{ count: "4", rank: "1st", label: "FIRST PLACE" }, { count: "3", rank: "2nd", label: "SECOND PLACE" }, { count: "2", rank: "3rd", label: "THIRD PLACE" }, { count: "Top 5", rank: "Top 5", label: "DATABRICKS · BMSCE" }].map(item => <button key={item.rank} onClick={() => { setFilter(item.rank); setHonorsOpen(true); }} aria-controls="st-honors" aria-expanded={honorsOpen && filter === item.rank}><strong>{item.count}</strong><span>{item.label}</span></button>)}<button className="st-honors-toggle" aria-expanded={honorsOpen} aria-controls="st-honors" onClick={() => setHonorsOpen(!honorsOpen)}>{honorsOpen ? "CLOSE HONORS −" : "VIEW HONORS +"}</button></div>
      {honorsOpen && <div className="st-honors" id="st-honors"><div className="st-honors-filters" role="group" aria-label="Filter competition results">{["All", "1st", "2nd", "3rd", "Top 5"].map(rank => <button key={rank} aria-pressed={filter === rank} onClick={() => setFilter(rank)}>{rank}</button>)}</div><p className="st-fine" aria-live="polite">{honors.filter(h => filter === "All" || h.rank === filter).length} results · As listed on LinkedIn</p><ol className="st-honors-list">{honors.filter(h => filter === "All" || h.rank === filter).map(honor => <li key={honor.event}><span className="st-honor-rank">{honor.rank}</span><span>{honor.event}{honor.detail && <small>{honor.detail}</small>}</span><span className="st-eyebrow">2026</span></li>)}</ol></div>}
    </section>
    <section id="contact" className="st-contact" aria-labelledby="st-contact-heading">
      <div className="st-section-head"><span className="st-eyebrow">06 / NEXT CONVERSATION</span><span className="st-eyebrow">BENGALURU / INDIA</span></div>
      <div className="st-contact-grid"><div><h2 id="st-contact-heading">Good things<br />start with<br /><em>a hello.</em></h2><p className="st-intro">An idea, an opportunity, or a difficult problem.<br />I’d like to hear about it.</p><div className="st-email-line"><a href={`mailto:${profile.email}`}>{profile.email}</a><button onClick={copyEmail} aria-label="Copy email address">COPY ↗</button></div><p className="st-fine st-copy-status" role="status">{copyStatus}</p><nav className="st-socials" aria-label="Social profiles">{[{ name: "GitHub", url: profile.socials.github }, { name: "LinkedIn", url: profile.socials.linkedin }, { name: "X", url: profile.socials.twitter }, { name: "Instagram", url: profile.socials.instagram }].map(social => <a href={social.url} key={social.name} target="_blank" rel="noopener noreferrer">{social.name}<span aria-hidden="true">↗</span></a>)}</nav></div>
        <form className="st-contact-form" onSubmit={draft}><span className="st-eyebrow">A NOTE, NOT A TICKET.</span><label htmlFor="st-name">01 / YOUR NAME</label><input id="st-name" name="name" value={name} onChange={event => setName(event.target.value)} autoComplete="name" required maxLength={100} placeholder="What should I call you?" pattern=".*\S.*" /><label htmlFor="st-email">02 / YOUR EMAIL</label><input id="st-email" type="email" name="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required maxLength={254} placeholder="Where can I reply?" /><label htmlFor="st-message">03 / WHAT’S ON YOUR MIND?</label><textarea id="st-message" name="message" value={message} onChange={event => setMessage(event.target.value)} required minLength={5} maxLength={3000} rows={4} placeholder="Tell me a little about it." /><button className="st-draft-button" type="submit" disabled={!name.trim() || !email.trim() || message.trim().length < 5}>OPEN EMAIL DRAFT <span aria-hidden="true">↗</span></button><p className="st-fine">Opens a draft in your mail app. Review and send it there. Nothing is sent or stored by this site.</p><p className="st-fine" role="status">{draftStatus}</p></form>
      </div>
    </section>
    <footer className="st-footer"><a href="#about">KV / KARTIKEY VARSHNEY</a><span>BUILD. BREAK. LEARN. REPEAT.</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
