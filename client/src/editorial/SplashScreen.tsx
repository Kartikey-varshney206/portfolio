import { useEffect, useId, useRef, useState } from 'react';
import './splash-screen.css';

type SplashPhase = 'visible' | 'exiting' | 'gone';

const AUTO_DISMISS_MS = 1450;
const EXIT_MS = 720;
const FLIGHT_MS = 660;

/** A brief entrance whose KV monogram resolves into the portfolio masthead. */
export default function SplashScreen() {
  const [phase, setPhase] = useState<SplashPhase>('visible');
  const dialogRef = useRef<HTMLElement>(null);
  const monogramRef = useRef<HTMLHeadingElement>(null);
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const startedExit = useRef(false);
  const exitTimer = useRef<number | undefined>(undefined);
  const scrollTimer = useRef<number | undefined>(undefined);
  const dismissRef = useRef<() => void>(() => {});
  const touchYRef = useRef<number | null>(null);
  const flightNodeRef = useRef<HTMLElement | null>(null);
  const flightTargetRef = useRef<HTMLElement | null>(null);
  const flightAnimationRef = useRef<Animation | null>(null);
  const exitDurationRef = useRef(EXIT_MS);
  const titleId = useId();
  const taglineId = useId();
  const statusId = useId();

  function continueScroll(delta: number) {
    if (scrollTimer.current !== undefined) window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      window.scrollBy({ top: delta, behavior: 'auto' });
      scrollTimer.current = undefined;
    }, exitDurationRef.current + 24);
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    let scrollLocked = true;
    let handleKeyDown: (event: KeyboardEvent) => void = () => {};

    const unlockScroll = () => {
      if (!scrollLocked) return;
      document.body.style.overflow = previousOverflow;
      scrollLocked = false;
    };

    function clearFlight() {
      flightAnimationRef.current?.cancel();
      flightAnimationRef.current = null;
      flightNodeRef.current?.remove();
      flightNodeRef.current = null;
      flightTargetRef.current?.removeAttribute('data-kv-flight');
      flightTargetRef.current = null;
      if (monogramRef.current) monogramRef.current.style.visibility = '';
    }

    function startMonogramFlight(): boolean {
      const source = monogramRef.current;
      const target = document.querySelector<HTMLElement>('[data-kv-destination="true"]');
      if (!source || !target || typeof source.animate !== 'function') return false;
      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (!from.width || !from.height || !to.width || !to.height) return false;

      const computed = window.getComputedStyle(source);
      const flight = document.createElement('span');
      flight.className = 'kv-splash__flight';
      flight.textContent = 'KV';
      flight.setAttribute('aria-hidden', 'true');
      Object.assign(flight.style, {
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`,
        color: computed.color,
        font: computed.font,
        letterSpacing: computed.letterSpacing,
        textIndent: computed.textIndent,
        textShadow: computed.textShadow,
        textAlign: 'center',
        lineHeight: computed.lineHeight,
        display: 'grid',
        placeItems: 'center',
      });

      source.style.visibility = 'hidden';
      target.setAttribute('data-kv-flight', 'pending');
      document.body.appendChild(flight);
      flightNodeRef.current = flight;
      flightTargetRef.current = target;

      const translateX = to.left - from.left;
      const translateY = to.top - from.top;
      const scaleX = to.width / from.width;
      const scaleY = to.height / from.height;
      try {
        const animation = flight.animate([
          { transform: 'translate3d(0,0,0) scale(1)' },
          { transform: `translate3d(${translateX}px,${translateY}px,0) scale(${scaleX},${scaleY})` },
        ], {
          duration: FLIGHT_MS,
          easing: 'cubic-bezier(.2,.82,.23,1)',
          fill: 'forwards',
        });
        flightAnimationRef.current = animation;
        animation.onfinish = () => {
          if (flightNodeRef.current === flight) {
            flight.remove();
            flightNodeRef.current = null;
          }
          if (flightTargetRef.current === target) {
            target.removeAttribute('data-kv-flight');
            flightTargetRef.current = null;
          }
        };
      } catch {
        clearFlight();
        return false;
      }
      return true;
    }

    document.body.style.overflow = 'hidden';

    const requestDismiss = () => {
      if (startedExit.current) return;
      startedExit.current = true;
      unlockScroll();
      document.removeEventListener('keydown', handleKeyDown);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) startMonogramFlight();
      exitDurationRef.current = reducedMotion ? 0 : EXIT_MS;
      setPhase('exiting');
      exitTimer.current = window.setTimeout(() => setPhase('gone'), exitDurationRef.current);
    };

    dismissRef.current = requestDismiss;
    handleKeyDown = (event: KeyboardEvent) => {
      if (startedExit.current) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        requestDismiss();
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        requestDismiss();
        continueScroll(Math.max(80, window.innerHeight * 0.72));
        return;
      }
      if (!event.altKey && !event.ctrlKey && !event.metaKey && (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar')) {
        event.preventDefault();
        requestDismiss();
        return;
      }
      if (event.key === 'Tab') {
        const first = enterButtonRef.current;
        const last = skipButtonRef.current;
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    enterButtonRef.current?.focus({ preventScroll: true });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const autoTimer = window.setTimeout(requestDismiss, reducedMotion ? 1200 : AUTO_DISMISS_MS);

    return () => {
      window.clearTimeout(autoTimer);
      if (exitTimer.current !== undefined) window.clearTimeout(exitTimer.current);
      if (scrollTimer.current !== undefined) window.clearTimeout(scrollTimer.current);
      document.removeEventListener('keydown', handleKeyDown);
      clearFlight();
      unlockScroll();
      dismissRef.current = () => {};
      if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <section
      ref={dialogRef}
      className={`kv-splash${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={`${taglineId} ${statusId}`}
      onClick={() => dismissRef.current()}
      onWheel={event => {
        if (startedExit.current) return;
        const delta = event.deltaY;
        event.preventDefault();
        dismissRef.current();
        continueScroll(delta);
      }}
      onTouchStart={event => {
        touchYRef.current = event.touches[0]?.clientY ?? null;
      }}
      onTouchMove={event => {
        if (startedExit.current) return;
        const nextY = event.touches[0]?.clientY;
        const previousY = touchYRef.current;
        if (nextY === undefined || previousY === null) return;
        const delta = previousY - nextY;
        touchYRef.current = nextY;
        event.preventDefault();
        dismissRef.current();
        continueScroll(delta);
      }}
    >
      <div className="kv-splash__texture" aria-hidden="true" />
      <div className="kv-splash__frame">
        <header className="kv-splash__masthead" aria-hidden="true">
          <span className="kv-splash__owner">Kartikey Varshney</span>
          <span className="kv-splash__folio">Independent portfolio <i>—</i> 01</span>
        </header>

        <div className="kv-splash__center">
          <div className="kv-splash__eyebrow" aria-hidden="true">
            <span className="kv-splash__index">KV / 00</span>
            <span className="kv-splash__rule" />
            <span>Ideas into reality</span>
          </div>

          <h1 id={titleId} ref={monogramRef} className="kv-splash__monogram">
            <span aria-hidden="true">KV</span>
            <span className="kv-splash__sr-only">Kartikey Varshney</span>
          </h1>

          <p id={taglineId} className="kv-splash__tagline">Ideas need a first commit.</p>
          <p className="kv-splash__description">From a first thought to something real — software, AI, and experiments built with intent.</p>

          <div className="kv-splash__actions">
            <button ref={enterButtonRef} className="kv-splash__enter" type="button">
              <span>Enter portfolio</span>
              <span className="kv-splash__arrow" aria-hidden="true">↗</span>
            </button>
            <button ref={skipButtonRef} className="kv-splash__skip" type="button">Skip intro</button>
          </div>
        </div>

        <footer className="kv-splash__footer">
          <span className="kv-splash__signature"><span aria-hidden="true">KV.</span> Software / AI / Making</span>
          <span className="kv-splash__continue">Scroll is yours <span aria-hidden="true">↓</span></span>
        </footer>
      </div>

      <p id={statusId} className="kv-splash__sr-only" role="status" aria-live="polite" aria-atomic="true">
        Welcome. This introduction continues automatically in a moment. Choose Enter portfolio or Skip intro to continue now.
      </p>
    </section>
  );
}
