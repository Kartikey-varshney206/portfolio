import { useCallback, useEffect, useState } from 'react';
import { SmoothCursor } from '@/components/lightswind/smooth-cursor';
import './portfolio-cursor.css';

type CursorPosition = { x: number; y: number };

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, textarea, select, summary, [tabindex]:not([tabindex="-1"])';

export default function PortfolioCursor() {
  const [enabled, setEnabled] = useState(false);

  const updateCursorState = useCallback((position: CursorPosition) => {
    const hovered = document.elementFromPoint(position.x, position.y)?.closest(INTERACTIVE_SELECTOR);
    document.documentElement.dataset.cursorState = hovered ? 'interactive' : 'default';
  }, []);

  const clearCursorState = useCallback(() => {
    delete document.documentElement.dataset.cursorState;
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      const shouldEnable = finePointer.matches && !reducedMotion.matches;
      document.documentElement.classList.toggle('has-smooth-cursor', shouldEnable);
      if (!shouldEnable) clearCursorState();
      setEnabled(shouldEnable);
    };

    update();
    finePointer.addEventListener('change', update);
    reducedMotion.addEventListener('change', update);

    return () => {
      finePointer.removeEventListener('change', update);
      reducedMotion.removeEventListener('change', update);
      document.documentElement.classList.remove('has-smooth-cursor');
      clearCursorState();
    };
  }, [clearCursorState]);

  if (!enabled) return null;

  return <SmoothCursor
    cursor={<span className="kv-smooth-cursor" aria-hidden="true"><span className="kv-smooth-cursor__core" /></span>}
    className="portfolio-smooth-cursor"
    size={16}
    color="#eb3842"
    hideOnLeave
    showTrail={false}
    rotateOnMove={false}
    scaleOnClick
    glowEffect={false}
    directPosition
    magneticDistance={0}
    magneticElements="[data-smooth-magnetic]"
    onCursorMove={updateCursorState}
    onCursorEnter={clearCursorState}
    onCursorLeave={clearCursorState}
  />;
}
