import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Maximize2, Minimize2, Terminal } from 'lucide-react';
import { completeCommand, type CliBlock } from './engine';
import { usePortfolioShell } from './shell';
import './terminal.css';

function Prompt({ path }: { path: string }) {
  return <span className="tty-prompt"><span className="tty-user">kartikey@portfolio</span><span className="tty-punctuation">:</span><span className="tty-path">{path}</span><span className="tty-dollar">$</span></span>;
}

function Output({ block, run }: { block: CliBlock; run: (command: string) => void }) {
  return <div className="tty-block">
    {block.heading && <strong>{block.heading}</strong>}
    {block.text && <pre>{block.text}</pre>}
    {!!block.actions?.length && <div className="tty-links">{block.actions.map((action, i) =>
      'command' in action
        ? <button key={i} type="button" title={action.command} onClick={() => run(action.command)}>{action.label}</button>
        : <a key={i} href={action.href} {...(action.href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{action.label}<span aria-hidden="true"> ↗</span></a>
    )}</div>}
  </div>;
}

export default function PortfolioTerminal() {
  const { entries, history, cwd, run, focusRequest } = usePortfolioShell();
  const [input, setInput] = useState('');
  const [matches, setMatches] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState('');
  const section = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLInputElement>(null);
  const latest = useRef<HTMLElement>(null);
  const historyIndex = useRef<number | null>(null);
  const draft = useRef('');
  const tabAt = useRef<string | null>(null);
  const lastEntry = entries.at(-1);
  const hasStarted = history.length > 0;

  function toPrompt() {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }
  function focusPrompt() {
    editor.current?.focus({ preventScroll: true });
    toPrompt();
  }
  function edit(value: string) {
    setInput(value); setMatches([]);
    historyIndex.current = null; tabAt.current = null;
  }
  function execute(raw: string) {
    if (!raw.trim()) return;
    edit(''); draft.current = '';
    run(raw.trim());
    editor.current?.focus({ preventScroll: true });
  }
  function readLatest() {
    if (!screen.current || !latest.current) return;
    const pane = screen.current;
    pane.scrollTop += latest.current.getBoundingClientRect().top - pane.getBoundingClientRect().top - 12;
    latest.current.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    toPrompt();
    if (hasStarted) setStatus(lastEntry ? `Output ready for ${lastEntry.command}.` : 'Screen cleared.');
  }, [lastEntry, hasStarted, matches, expanded]);
  useEffect(() => {
    if (!focusRequest) return;
    const frame = requestAnimationFrame(() => {
      focusPrompt();
      section.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === 'l') { e.preventDefault(); run('clear'); setMatches([]); toPrompt(); return; }
      if (key === 'u') {
        e.preventDefault(); const el = e.currentTarget;
        const remainder = input.slice(el.selectionEnd ?? input.length); edit(remainder);
        requestAnimationFrame(() => el.setSelectionRange(0, 0)); return;
      }
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!history.length || e.altKey || e.metaKey || e.ctrlKey) return;
      if (historyIndex.current === null) {
        if (e.key === 'ArrowDown') return;
        draft.current = input; historyIndex.current = history.length;
      }
      e.preventDefault();
      const n = Math.max(0, Math.min(history.length, historyIndex.current + (e.key === 'ArrowUp' ? -1 : 1)));
      historyIndex.current = n === history.length ? null : n;
      setInput(n === history.length ? draft.current : history[n]); setMatches([]); tabAt.current = null;
      requestAnimationFrame(() => editor.current?.setSelectionRange(editor.current.value.length, editor.current.value.length));
      return;
    }
    if (e.key === 'Escape') { setMatches([]); tabAt.current = null; return; }
    // A second Tab or Shift+Tab always releases focus to ordinary page navigation.
    if (e.key !== 'Tab' || e.shiftKey || !input.trim() || tabAt.current === input) return;
    if (e.currentTarget.selectionStart !== input.length || e.currentTarget.selectionEnd !== input.length) return;
    const options = [...new Set(completeCommand(input, cwd))];
    if (!options.length || (options.length === 1 && options[0] === input)) return;
    let prefix = options[0];
    for (const opt of options.slice(1)) {
      while (prefix && !opt.toLowerCase().startsWith(prefix.toLowerCase())) prefix = prefix.slice(0, -1);
    }
    const next = options.length === 1 ? options[0] : prefix.length > input.length ? prefix : input;
    e.preventDefault(); setInput(next); setMatches(options.length > 1 ? options : []);
    tabAt.current = next; historyIndex.current = null;
    setStatus(options.length > 1 ? `${options.length} completions. Press Tab again to navigate.` : `Completed ${next}.`);
  }

  return <section id="lab" className={`tty${expanded ? ' tty-expanded' : ''}`} ref={section} aria-labelledby="tty-title">
    <div className="frame">
      <div className="tty-caption"><h2 id="tty-title"><span>01 /</span> Terminal</h2><span>PORTFOLIO SHELL</span></div>
      <div className="tty-window" onKeyDown={e => { if (e.key === 'Escape' && expanded) setExpanded(false); }}>
        <div className="tty-bar">
          <span className="tty-lamps" aria-hidden="true"><i/><i/><i/></span>
          <span className="tty-title"><Terminal size={13} aria-hidden="true"/>kartikey@portfolio <span>—</span> {cwd}</span>
          <button type="button" onClick={() => setExpanded(v => !v)} aria-label={expanded ? 'Restore terminal height' : 'Expand terminal height'} aria-pressed={expanded} title={expanded ? 'Restore terminal' : 'Expand terminal'}>{expanded ? <Minimize2 size={14}/> : <Maximize2 size={14}/>}</button>
        </div>
        <div ref={screen} className="tty-screen" tabIndex={0} aria-label="Terminal scrollback and command line" onClick={e => {
          if (e.target === e.currentTarget && !window.getSelection()?.toString()) focusPrompt();
        }}>
          <div id="tty-output" role="log" aria-live="off" aria-label="Command output">
            {!hasStarted && <div className="tty-motd">
              <strong>Kartikey Varshney <span>/ portfolio shell</span></strong>
              <p>Browse my projects, source code and field notes.</p>
              <p>Type <button onClick={() => execute('help')}>help</button> for commands, or start with <button onClick={() => execute('ls')}>ls</button>.</p>
            </div>}
            {entries.map((entry, index) => <article key={entry.id} ref={index === entries.length - 1 ? latest : undefined} tabIndex={-1} className={`tty-entry${entry.result.error ? ' tty-error' : ''}`} aria-label={`Command: ${entry.command}`}>
              <div className="tty-echo"><Prompt path={entry.cwd}/>{' '}<code>{entry.command}</code></div>
              {entry.result.blocks.map((block, i) => <Output block={block} run={execute} key={i}/>)}
            </article>)}
          </div>
          <form className="tty-line" onSubmit={e => { e.preventDefault(); execute(input); }}>
            <label htmlFor="tty-input"><span className="tty-sr">Portfolio command</span><span aria-hidden="true"><Prompt path={cwd}/></span></label>
            <span className="tty-editor"><input id="tty-input" ref={editor} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" maxLength={256} aria-controls="tty-output" aria-describedby="tty-keys" value={input} onChange={e => edit(e.target.value)} onKeyDown={onKey}/></span>
            <button type="submit" className="tty-submit" aria-label="Run command" title="Run command" disabled={!input.trim()}>↵</button>
          </form>
          {!!matches.length && <div role="group" aria-label="Tab completions" className="tty-completions">{matches.map(c => <button key={c} type="button" onClick={() => { edit(c); focusPrompt(); }}>{c}</button>)}</div>}
        </div>
        <div className="tty-status"><span id="tty-keys">Enter <em>run</em>　Tab <em>complete</em>　↑↓ <em>history</em></span>
          {lastEntry ? <button type="button" onClick={readLatest}>↑ Read last output</button> : <span className="tty-local">Local session</span>}
        </div>
      </div>
    </div>
    <div className="tty-sr" role="status" aria-live="polite">{status}</div>
  </section>;
}
