import { useState, type FormEvent } from "react";
import { certifications, process, snapshot, studioProfile as profile, timeline, volunteering } from "./studioData";
import { useRepositoryCount } from "../components/useRepositoryCount";
import DocumentLinks from "../components/DocumentLinks";
import Skills from "./Skills";
import "./studio.css";

type ContextItem = { date: string; title: string; subtitle: string; detail: string };
function ContextList({ items }: { items: ContextItem[] }) {
  return <div className="st-timeline">{items.map(item => <details className="st-timeline-item" key={item.title}>
    <summary><span className="st-eyebrow">{item.date}</span><span className="st-timeline-title">{item.title}<span aria-hidden="true">+</span></span><span className="st-timeline-subtitle">{item.subtitle}</span></summary><p>{item.detail}</p>
  </details>)}</div>;
}

export default function Studio() {
  const repositories = useRepositoryCount();
  const [copyStatus, setCopyStatus] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyStatus("Email copied."); }
    catch { setCopyStatus("Select the email address below to copy it manually."); }
  }
  function draft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name.trim()}`);
    const body = encodeURIComponent(`Hi Kartikey,\n\n${message.trim()}\n\n${name.trim()}\nReply to: ${email.trim()}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setDraftStatus("Draft requested in your mail app. Review and send it there. Nothing was sent by this website.");
  }
  return <div className="st-studio">
    <section id="about" className="st-about" aria-labelledby="st-about-heading">
      <div className="st-section-head"><span className="st-eyebrow">04 / BEHIND THE BUILDS</span><span className="st-eyebrow">BENGALURU, INDIA</span></div>
      <div className="st-about-grid">
        <div className="st-education"><span className="st-eyebrow">FORMAL EDUCATION</span><h2 id="st-about-heading">Foundations.<br />Then curiosity.</h2>
          <ContextList items={timeline}/>
          <h3 className="st-context-heading">Certifications <span>LEARNING / NOT DEGREES</span></h3><ContextList items={certifications}/>
        </div>
        <div className="st-process"><span className="st-eyebrow">THE WAY I WORK</span><h2>Make it useful.<br />Keep learning.</h2>
          <p className="st-intro">AI, software, and real-world problems.<br />A working demo over a perfect slide.</p>
          <details className="st-method"><summary>How I build <span aria-hidden="true">+</span></summary><ol>{process.map(step => <li key={step.title}><strong>{step.title}</strong><p>{step.text}</p></li>)}</ol></details>
          <div className="st-metrics"><span className="st-eyebrow">GITHUB / PUBLIC REPOSITORIES</span><div className="st-metric-row"><strong>{repositories.toString().padStart(2,"0")}</strong><span>public repositories<br />including forks</span></div><p className="st-fine">Updates from GitHub when available. Offline fallback: {snapshot.repositories}, checked {snapshot.checkedAt}.</p><a className="st-text-link" href={profile.socials.github} target="_blank" rel="noopener noreferrer">Explore the source ↗</a></div>
          <h3 className="st-context-heading">Community <span>VOLUNTEERING / NOT EDUCATION</span></h3><ContextList items={volunteering}/>
        </div>
      </div>
    </section>
    <Skills/>
    <section id="contact" className="st-contact" aria-labelledby="st-contact-heading">
      <div className="st-section-head"><span className="st-eyebrow">06 / NEXT CONVERSATION</span><span className="st-eyebrow">BENGALURU / INDIA</span></div>
      <div className="st-contact-grid"><div><h2 id="st-contact-heading">Good things<br />start with <em>a hello.</em></h2><p className="st-intro">An idea, an opportunity, or a difficult problem.<br />I’d like to hear about it.</p><div className="st-email-line"><a href={`mailto:${profile.email}`}>{profile.email}</a><button onClick={copyEmail} aria-label="Copy email address">COPY ↗</button></div><p className="st-fine st-copy-status" role="status">{copyStatus}</p><nav className="st-socials" aria-label="Social profiles">{[{ name:"GitHub",url:profile.socials.github },{ name:"LinkedIn",url:profile.socials.linkedin },{ name:"X",url:profile.socials.twitter },{ name:"Instagram",url:profile.socials.instagram }].map(social => <a href={social.url} key={social.name} target="_blank" rel="noopener noreferrer">{social.name}<span aria-hidden="true">↗</span></a>)}</nav><DocumentLinks placement="end"/></div>
        <form className="st-contact-form" onSubmit={draft}><span className="st-eyebrow">A NOTE, NOT A TICKET.</span><label htmlFor="st-name">01 / YOUR NAME</label><input id="st-name" name="name" value={name} onChange={event=>setName(event.target.value)} autoComplete="name" required maxLength={100} placeholder="What should I call you?" pattern=".*\S.*"/><label htmlFor="st-email">02 / YOUR EMAIL</label><input id="st-email" type="email" name="email" value={email} onChange={event=>setEmail(event.target.value)} autoComplete="email" required maxLength={254} placeholder="Where can I reply?"/><label htmlFor="st-message">03 / WHAT’S ON YOUR MIND?</label><textarea id="st-message" name="message" value={message} onChange={event=>setMessage(event.target.value)} required minLength={5} maxLength={3000} rows={3} placeholder="Tell me a little about it."/><button className="st-draft-button" type="submit" disabled={!name.trim()||!email.trim()||message.trim().length<5}>OPEN EMAIL DRAFT <span aria-hidden="true">↗</span></button><p className="st-fine">Opens your mail app. Nothing is sent or stored by this site.</p><p className="st-fine" role="status">{draftStatus}</p></form>
      </div>
    </section>
    <footer className="st-footer"><a href="#top">KV / KARTIKEY VARSHNEY</a><span>BUILD. BREAK. LEARN. REPEAT.</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
