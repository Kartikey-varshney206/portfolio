import { useEffect } from "react";
import "./materialize.css";

const WORD_TARGETS = [
  "#lab .tty-caption h2",
  "#work #wrk-heading",
  "#about h2",
  "#about .st-signature blockquote",
  "#about .st-signature-name",
  "#skills #sk-heading",
  "#contact #st-contact-heading",
].join(", ");

const BLOCK_TARGETS = [
  "#lab .tty-caption > span",
  "#work .wrk-archive-toggle",
  "#work .wrk-project-meta",
  "#work .wrk-footnote",
  "#about .st-section-head",
  "#about .st-education > .st-eyebrow",
  "#about .st-process > .st-eyebrow",
  "#about .st-intro",
  "#about .st-timeline-item",
  "#about .st-process-list > li",
  "#about .st-metrics > *",
  "#about .st-signature > .st-eyebrow",
  "#about .st-signature-bottom > p",
  "#about .st-signature-bottom > .st-eyebrow",
  "#skills .st-section-head",
  "#skills .sk-intro-note",
  "#skills .sk-controls",
  "#skills .sk-results-meta",
  "#skills .sk-domain",
  "#skills .sk-footnote",
  "#awards .st-section-head",
  "#awards .st-achievement-strip > button",
  "#contact .st-section-head",
  "#contact .st-intro",
  "#contact .st-email-line",
  "#contact .st-socials",
  "#contact .st-contact-form",
  ".st-footer",
].join(", ");

function splitIntoWords(element: HTMLElement) {
  if (element.dataset.ghost === "words") return;
  element.dataset.ghost = "words";
  let wordIndex = 0;

  function walk(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? "";
      if (!value.trim()) return;
      const frag = document.createDocumentFragment();
      const parts = value.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          const sp = document.createElement("span");
          sp.className = "gm-space";
          sp.textContent = part;
          frag.appendChild(sp);
        } else {
          const span = document.createElement("span");
          span.className = "gm-word";
          span.style.setProperty("--gm-i", String(wordIndex++));
          span.textContent = part;
          frag.appendChild(span);
        }
      }
      node.parentNode?.replaceChild(frag, node);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (el.tagName === "BR" || el.classList.contains("gm-word") || el.classList.contains("gm-space")) return;
      Array.from(el.childNodes).forEach(walk);
    }
  }

  Array.from(element.childNodes).forEach(walk);
}

export function useScrollMaterialize() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || typeof IntersectionObserver === "undefined") return;

    const main = document.querySelector("main");
    if (!main) return;

    const tracked = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      entries => {
        const vh = window.innerHeight;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add("gm-in");
          } else if (entry.boundingClientRect.top > vh + 24) {
            // Reset silently when scrolled back above so scrolling down replays the reveal.
            el.classList.remove("gm-in");
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );

    function registerAll() {
      main!.querySelectorAll<HTMLElement>(WORD_TARGETS).forEach(el => {
        if (el.closest("dialog, #tty-output")) return;
        if (!tracked.has(el)) {
          splitIntoWords(el);
          tracked.add(el);
          if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
            el.classList.add("gm-in");
          }
          observer.observe(el);
        }
      });

      const siblings = new Map<Element, number>();
      main!.querySelectorAll<HTMLElement>(BLOCK_TARGETS).forEach(el => {
        if (el.closest("dialog, #tty-output") || el.dataset.ghost === "words") return;
        if (!tracked.has(el)) {
          el.dataset.ghost = "block";
          const parent = el.parentElement ?? main!;
          const idx = siblings.get(parent) ?? 0;
          siblings.set(parent, idx + 1);
          el.style.setProperty("--gm-delay", `${Math.min(idx, 5) * 65}ms`);
          tracked.add(el);
          if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
            el.classList.add("gm-in");
          }
          observer.observe(el);
        }
      });
    }

    registerAll();

    // Pick up newly mounted skill cards or list items without leaving anything invisible.
    const mutation = new MutationObserver(() => registerAll());
    mutation.observe(main, { childList: true, subtree: true });

    const onMotionChange = () => {
      if (reduced.matches) {
        tracked.forEach(el => el.classList.add("gm-in"));
      }
    };
    reduced.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      mutation.disconnect();
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);
}
