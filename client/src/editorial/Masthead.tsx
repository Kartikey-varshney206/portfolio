import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, Command, Menu, Search, Terminal, X } from 'lucide-react';
import { usePortfolioShell } from '../cli/shell';
import './masthead.css';

const sections = [
  ['Awards', '#awards'], ['Portfolio CLI / developer terminal', '#lab'], ['Work', '#work'],
  ['About', '#about'], ['Skills', '#skills'], ['Contact', '#contact'],
];
const items = [...sections,
  ['GitHub', 'https://github.com/Kartikey-varshney206'],
  ['LinkedIn', 'https://www.linkedin.com/in/kartikey-varshney-206u/'],
];

export default function Masthead() {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState(0);
  const { launchCli } = usePortfolioShell();
  const results = items.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));

  const openMenu = useCallback(() => {
    setQuery(''); setSelected(0); dialog.current?.showModal(); search.current?.focus();
  }, []);

  function go(url: string) {
    dialog.current?.close();
    if (url === '#lab') launchCli();
    else if (url.startsWith('#')) { location.hash = url; document.querySelector(url)?.scrollIntoView(); }
    else window.open(url, '_blank', 'noopener,noreferrer');
  }
  function cliLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); launchCli();
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open]') && !dialog.current?.open) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close(); else openMenu();
    }
    function onScroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.current?.style.setProperty('transform', `scaleX(${max > 0 ? scrollY / max : 0})`);
      let current = '';
      for (const [, id] of sections) {
        const element = document.querySelector(id);
        if (element && element.getBoundingClientRect().top <= innerHeight * .42) current = id;
      }
      setActive(current);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); };
  }, [openMenu]);

  return <>
    <a className="skip" href="#work">Skip to projects</a>
    <header className="mast"><div className="mast-row frame">
      <a href="#top" className="mast-brand" aria-label="Kartikey Varshney, back to top"><span className="mast-brand__mark" data-kv-destination="true">KV</span><span aria-hidden="true">.</span></a>
      <div className="mast-edition"><b>Engineering portfolio</b><span>Independent builds / 2026</span></div>
      <nav aria-label="Main navigation">{sections.filter(([s]) => ['Awards', 'Work', 'About', 'Skills', 'Contact'].includes(s)).map(([s, id]) =>
        <a key={id} href={id} aria-current={active === id ? 'location' : undefined}>{s}{s === 'Contact' && <ArrowUpRight size={12}/>}</a>
      )}</nav>
      <a className="mast-cli" href="#lab" onClick={cliLink} aria-label="Open portfolio CLI" aria-current={active === '#lab' ? 'location' : undefined}><Terminal size={14} aria-hidden="true"/> CLI</a>
      <button onClick={openMenu} className="mast-menu" aria-label="Open navigation and command search"><Menu size={16}/><span>Menu</span><kbd>⌘ K</kbd></button>
    </div><div className="mast-progress" ref={progress}/></header>
    <dialog className="kv-palette" aria-labelledby="palette-title" ref={dialog} onClick={event => {
      if (event.target !== dialog.current) return;
      const r = dialog.current.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current.close();
    }}>
      <div className="pal-head"><span><Command size={14}/>Portfolio index</span><button aria-label="Close index" onClick={() => dialog.current?.close()}><X size={19}/></button></div>
      <h2 id="palette-title">Quick navigation</h2>
      <label className="pal-input"><Search size={17}/><input ref={search} type="search" value={query} placeholder="Search sections and links" aria-label="Search sections and links" onChange={event => { setQuery(event.target.value); setSelected(0); }} onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault(); setSelected(v => (v + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(1, results.length));
        }
        if (event.key === 'Enter' && results[selected]) go(results[selected][1]);
      }}/></label>
      <div className="pal-list">{results.map(([name, url], i) => <button key={name} className={selected === i ? 'on' : ''} onFocus={() => setSelected(i)} onClick={() => go(url)}>
        <small>0{i + 1}</small>{name}{url.startsWith('#') ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}
      </button>)}{!results.length && <p>No match. Try “CLI”, “work” or “GitHub”.</p>}</div>
      <p className="pal-foot">↑ ↓ Navigate &nbsp; / &nbsp; Enter to open &nbsp; / &nbsp; Esc to close</p>
    </dialog>
  </>;
}
