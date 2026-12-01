import { useEffect, useRef } from 'react';
import './fieldmark.css';

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** A sampled, decorative signal: input-driven, with no perpetual idle loop. */
export default function FieldMark({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || !window.IntersectionObserver || !window.ResizeObserver) return;

    const section = canvas.closest('section') ?? canvas.parentElement ?? canvas;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previousTime = 0;
    let visible = false;
    let disposed = false;
    let width = 140;
    let height = 50;
    let bounds = canvas.getBoundingClientRect();
    let pointer: { x: number; y: number } | null = null;
    const state = { progress: 0, x: 0, y: 0, proximity: 0 };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    };

    const schedule = () => {
      if (!disposed && visible && !document.hidden && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };

    function draw(time: number) {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      bounds = canvas!.getBoundingClientRect();
      if (!bounds.width || !bounds.height) {
        previousTime = 0;
        return;
      }

      const sectionBounds = section.getBoundingClientRect();
      const progress = reducedMotion.matches
        ? 0
        : clamp(-sectionBounds.top / Math.max(sectionBounds.height * 0.8, 1));
      const dx = pointer ? pointer.x - (bounds.left + bounds.width / 2) : 0;
      const dy = pointer ? pointer.y - (bounds.top + bounds.height / 2) : 0;
      const proximity = !reducedMotion.matches && pointer
        ? Math.pow(1 - clamp(Math.hypot(dx, dy) / 220), 2)
        : 0;
      const target = {
        progress,
        x: clamp(dx / 110, -1, 1) * proximity,
        y: clamp(dy / 80, -1, 1) * proximity,
        proximity,
      };
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 16;
      const ease = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 95);
      previousTime = time;
      let unsettled = false;
      for (const key of ['progress', 'x', 'y', 'proximity'] as const) {
        state[key] += (target[key] - state[key]) * ease;
        if (Math.abs(target[key] - state[key]) > 0.0005) unsettled = true;
        else state[key] = target[key];
      }

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (canvas!.width !== pixelWidth || canvas!.height !== pixelHeight) {
        canvas!.width = pixelWidth;
        canvas!.height = pixelHeight;
      }
      context!.setTransform(pixelWidth / 140, 0, 0, pixelHeight / 50, 0, 0);
      context!.clearRect(0, 0, 140, 50);

      const sample = (t: number, echo = false) => {
        const envelope = Math.pow(Math.sin(Math.PI * t), 1.2);
        const stretch = 1 + state.progress * 0.65 + state.proximity * 0.12;
        const phase = (t * Math.PI * 3.3) / stretch - state.progress * 3.4;
        const decay = 1 - state.progress * 0.67;
        const wave = Math.sin(phase) + Math.sin(phase * 1.9 + 0.65) * 0.17;
        return {
          x: 8 + t * 124 + state.x * envelope * 3,
          y: 25 + wave * envelope * (echo ? 8 : 12) * decay
            + state.y * envelope * 7 + (echo ? 3 : 0),
        };
      };
      const dot = (x: number, y: number, radius: number, color: string) => {
        context!.beginPath();
        context!.arc(x, y, radius, 0, Math.PI * 2);
        context!.fillStyle = color;
        context!.fill();
      };

      // Slightly offset warm-gray samples keep the trace tactile, not neon.
      for (let i = 0; i <= 32; i++) {
        const p = sample(i / 32, true);
        dot(p.x, p.y, 0.55, 'rgba(177, 163, 151, 0.38)');
      }
      for (let i = 0; i <= 44; i++) {
        const p = sample(i / 44);
        dot(p.x, p.y, 0.72, `rgba(221, 68, 72, ${0.68 - state.progress * 0.2})`);
      }
      [0.09, 0.32, 0.59, 0.84].forEach((t, index) => {
        const p = sample(t);
        dot(p.x, p.y, index === 1 ? 2 : 1.65,
          index % 2 ? '#e34b50' : '#b1a397');
      });

      if (unsettled && !reducedMotion.matches) schedule();
      else previousTime = 0;
    }

    const move = (event: PointerEvent) => {
      if (reducedMotion.matches || event.pointerType === 'touch' || !visible) return;
      const nearby = event.clientX > bounds.left - 220
        && event.clientX < bounds.right + 220
        && event.clientY > bounds.top - 220
        && event.clientY < bounds.bottom + 220;
      if (!nearby && !pointer) return;
      pointer = nearby ? { x: event.clientX, y: event.clientY } : null;
      schedule();
    };
    const reset = () => { pointer = null; schedule(); };
    const scroll = () => {
      // A stationary pointer should not bend the signal as it scrolls past.
      pointer = null;
      schedule();
    };
    const visibility = () => {
      if (document.hidden) { pointer = null; stop(); }
      else schedule();
    };
    const motionChange = () => { pointer = null; stop(); schedule(); };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      if (visible) schedule();
      else { pointer = null; stop(); }
    });
    const resize = new ResizeObserver(schedule);
    intersection.observe(canvas);
    resize.observe(canvas);
    resize.observe(section);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', leaveWindow, { passive: true });
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    reducedMotion.addEventListener('change', motionChange);

    function leaveWindow(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }

    return () => {
      disposed = true;
      stop();
      intersection.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leaveWindow);
      window.removeEventListener('blur', reset);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      document.removeEventListener('visibilitychange', visibility);
      reducedMotion.removeEventListener('change', motionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`kv-field-mark ${className}`.trim()}
      width={280}
      height={100}
      aria-hidden="true"
      title="Sampled signal"
    />
  );
}
