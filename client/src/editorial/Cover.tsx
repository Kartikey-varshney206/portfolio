import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Asterisk, Globe2 } from 'lucide-react';
import FieldMark from './FieldMark';
import './cover.css';
import DocumentLinks from '../components/DocumentLinks';
import { useRepositoryCount } from '../components/useRepositoryCount';
import { honors } from './studioData';

/** Scroll and fine-pointer parallax drive compositor-only transforms; native scrolling stays untouched. */
export default function Cover() {
  const node = useRef<HTMLElement>(null);
  const repositoryCount = useRepositoryCount();

  useEffect(() => {
    const el = node.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let previousProgress = -1;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const draw = () => {
      frame = 0;
      const bounds = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(bounds.height, 1)));
      const nextProgress = Number(progress.toFixed(4));
      if (nextProgress !== previousProgress) {
        previousProgress = nextProgress;
        el.style.setProperty('--cover-progress', String(nextProgress));
      }

      if (finePointer.matches && !reducedMotion.matches) {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        const settled = Math.abs(targetX - currentX) < 0.002 && Math.abs(targetY - currentY) < 0.002;
        if (settled) {
          currentX = targetX;
          currentY = targetY;
        }
        el.style.setProperty('--px', currentX.toFixed(4));
        el.style.setProperty('--py', currentY.toFixed(4));
        if (!settled) frame = window.requestAnimationFrame(draw);
      }
    };

    const schedule = () => {
      if (!reducedMotion.matches && !frame) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches || reducedMotion.matches) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      schedule();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    const motionChange = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousProgress = -1;
      if (reducedMotion.matches) {
        targetX = 0;
        targetY = 0;
        currentX = 0;
        currentY = 0;
        el.style.setProperty('--cover-progress', '0');
        el.style.setProperty('--px', '0');
        el.style.setProperty('--py', '0');
      } else {
        schedule();
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    reducedMotion.addEventListener('change', motionChange);
    const resize = new ResizeObserver(schedule);
    resize.observe(el);
    motionChange();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      reducedMotion.removeEventListener('change', motionChange);
      resize.disconnect();
      el.style.removeProperty('--cover-progress');
      el.style.removeProperty('--px');
      el.style.removeProperty('--py');
    };
  }, []);

  return (
    <section id="top" className="kv-cover frame" ref={node} aria-label="Introduction">
      <div className="kv-depth-aura" aria-hidden="true" />

      <div className="kv-mast-layer" aria-hidden="true">
        <svg className="kv-mast" viewBox="0 0 1000 260" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#f03740" />
              <stop offset=".48" stopColor="#c41c25" />
              <stop offset="1" stopColor="#420e12" />
            </linearGradient>
          </defs>
          <text x="-2" y="254" textLength="1003" lengthAdjust="spacingAndGlyphs" fill="url(#ink)" fontFamily="Anton, Impact, sans-serif" fontSize="291">PORTFOLIO</text>
        </svg>
      </div>

      <div className="kv-portrait-plane">
        <div className="kv-portrait-motion">
          <img
            className="kv-portrait"
            src={`${import.meta.env.BASE_URL}images/kartikey-portrait-960.webp`}
            srcSet={`${import.meta.env.BASE_URL}images/kartikey-portrait-560.webp 560w, ${import.meta.env.BASE_URL}images/kartikey-portrait-960.webp 960w`}
            sizes="(max-width: 440px) 260px, (max-width: 800px) 300px, (max-width: 1100px) 410px, 560px"
            width={960}
            height={1176}
            alt="Studio portrait of Kartikey Varshney wearing dark sunglasses, a black suit, white shirt and black tie with crimson rim lighting"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      <div className="kv-mast-ghost" aria-hidden="true">
        <svg className="kv-mast" viewBox="0 0 1000 260" preserveAspectRatio="none">
          <text x="-2" y="254" textLength="1003" lengthAdjust="spacingAndGlyphs" fill="none" stroke="rgba(255,235,228,.2)" strokeWidth="1.2" fontFamily="Anton, Impact, sans-serif" fontSize="291">PORTFOLIO</text>
        </svg>
      </div>

      <div className="kv-intro">
        <div className="kv-hand">Hello, I’m</div>
        <h1><span>Kartikey</span><span>Varshney<span className="kv-dot">.</span></span></h1>
        <p className="kv-role">Software developer <span>/</span> AI &amp; ML</p>
        <p className="kv-bio">I build software that works beyond the screen — from assistive vision to augmented reality.</p>
        <a href="#work" className="kv-work-link">Explore my work <ArrowDownRight size={15} /></a>
        <DocumentLinks placement="start"/>
      </div>

      <div className="kv-field"><FieldMark /></div>
      <div className="kv-side-note">
        <span className="kv-star"><Asterisk size={23} strokeWidth={1.1} /></span>
        <span>Code, vision &amp;<br />physical computing.</span>
      </div>
      <aside className="kv-metrics" aria-label="Engineering at a glance">
        {[
          [String(honors.length).padStart(2, '0'), 'Competition', 'honors'],
          [String(honors.filter(honor => honor.rank === '1st' || honor.rank === 'Winner').length).padStart(2, '0'), 'Hackathon & ideathon', 'wins'],
          [String(repositoryCount).padStart(2, '0'), 'Public', 'repositories'],
        ].map(([n, label, suffix], i) => (
          <a key={label} className="kv-stat" href={i === 2 ? 'https://github.com/Kartikey-varshney206?tab=repositories' : '#awards'} target={i === 2 ? '_blank' : undefined} rel={i === 2 ? 'noreferrer' : undefined}>
            <strong>{n}</strong><span>{label}<br />{suffix}</span><ArrowUpRight className="kv-stat-arrow" size={12} />
          </a>
        ))}
      </aside>
      <div className="kv-colophon">
        <span><Globe2 size={14} /> Bengaluru, India</span>
        <a href="#awards">Latest win &amp; honors <ArrowDown size={12} /></a>
      </div>
    </section>
  );
}
