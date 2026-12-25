import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../client/src/editorial/Awards.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../client/src/editorial/awards.css', import.meta.url), 'utf8');

test('achievement photos cannot navigate to original files, new tabs, or browser fullscreen', () => {
  assert.doesNotMatch(component, /<a(?:\s|>)/);
  assert.doesNotMatch(component, /target\s*=\s*["']_blank["']|window\.open\s*\(/);
  assert.doesNotMatch(component, /OPEN ORIGINAL|Open original photo|Click a photo to open/);
  assert.doesNotMatch(component, /requestFullscreen\s*\(/);
});

test('the latest achievement stays inline while other listings share one accessible popup', () => {
  const inlineFeature = component.slice(component.indexOf('className="aw-feature-note"'), component.indexOf('</article>'));
  assert.match(inlineFeature, /<EnvelopeReveal/);
  assert.match(inlineFeature, /isOpen=\{latestEnvelopeOpen\}/);
  assert.match(inlineFeature, /zoomMode="inline"/);
  assert.match(component, /if \(honor\.id === latest\?\.id\)\s*\{[\s\S]*?setLatestEnvelopeOpen[\s\S]*?return;/);
  assert.match(component, /selected\s*&&/);
  assert.match(component, /<EnvelopeDialog(?:\s|>)/);
  assert.doesNotMatch(component, /AwardPanel|ArchiveDialog|selectedPodium|selectedArchive|aw-inline-panel/);
  assert.match(component, /<dialog(?:\s|>)/);
  assert.match(component, /\.showModal\s*\(/);
  assert.match(component, /aria-label(?:ledby)?=/);
  assert.match(component, /onCancel|addEventListener\(["']cancel/);
});

test('one envelope renders a growing photo stack rather than truncating to three photos', () => {
  assert.match(component, /Math\.max\(3,\s*paths\.length\)/);
  assert.match(component, /data-photo-index/);
  assert.match(component, /data-stack-depth/);
  assert.match(component, /data-front-index/);
  assert.doesNotMatch(component, /paths\.slice\(\s*0\s*,\s*3\s*\)/);
});

test('photo containment and reduced-motion support remain explicit', () => {
  assert.match(styles, /object-fit\s*:\s*contain/);
  assert.match(styles, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(styles, /\.aw-envelope-scene\s*\{[^}]*max-width\s*:\s*380px/s);
  assert.match(component, /aria-expanded/);
});

test('reduced-motion photo cycling bypasses delayed shuffle phases', () => {
  assert.match(component, /function shuffleBy[\s\S]*?matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches[\s\S]*?setPhotoIndex[\s\S]*?return;/);
  assert.match(component, /aria-busy=\{shufflePhase !== "idle"\}/);
});

test('opening and shuffling have separate animation phases and timers are cleared on close', () => {
  assert.match(styles, /\.is-revealing\s+\.aw-photo-card\s*\{[^}]*aw-photo-stack-lift/);
  assert.doesNotMatch(styles, /\.is-open\s+\.aw-photo-card\s*\{[^}]*animation\s*:\s*aw-photo-stack-lift/);
  assert.match(component, /clearTimeout\(shuffleTimerRef\.current\)/);
  assert.match(component, /clearTimeout\(revealTimerRef\.current\)/);
});

test('inline photo zoom has a separate accessible control and remains modest', () => {
  assert.match(component, /Zoom photo/);
  assert.match(component, /aria-pressed/);
  assert.match(component, /data-zoomed/);
  const factors = [...styles.matchAll(/scale\((1\.\d+)\)/g)].map(match => Number(match[1]));
  assert.ok(factors.some(scale => scale >= 1.05 && scale <= 1.25), 'photo zoom should be a modest enlargement');
});

test('popup zoom is a centered 75%-viewport photo view, not a page transform', () => {
  assert.match(component, /zoomMode === "viewport" && isZoomed && frontPath/);
  assert.match(component, /className="aw-large-photo"/);
  assert.match(component, /data-zoom-mode="viewport"/);
  assert.match(styles, /\.aw-large-photo\s*\{[^}]*position:fixed[^}]*left:50%[^}]*top:50%[^}]*width:75vw[^}]*height:75dvh[^}]*translate\(-50%,-50%\)/);
  assert.match(styles, /\.aw-large-photo-image img\s*\{[^}]*object-fit:contain/);
});

test('zoomed outside clicks are handled before overlay dismissal', () => {
  assert.match(component, /onClickCapture/);
  assert.match(component, /getBoundingClientRect\(\)/);
  assert.match(component, /stopPropagation\(\)/);
  assert.match(component, /onCancel/);
});
