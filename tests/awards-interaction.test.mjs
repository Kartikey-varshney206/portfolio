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
  assert.match(inlineFeature, /envelopePlacement="inline"/);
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

test('every achievement shares one accessible large photo Zoom component', () => {
  assert.match(component, /Zoom photo/);
  assert.match(component, /aria-pressed/);
  assert.match(component, /data-zoomed/);
  assert.match(component, /function PhotoZoomDialog/);
  assert.equal([...component.matchAll(/<PhotoZoomDialog(?:\s|>)/g)].length, 1);
  assert.match(component, /isZoomed && frontPath/);
  assert.doesNotMatch(component, /zoomMode/);
  assert.doesNotMatch(styles, /scale\(1\.16\)/);
});

test('the actual zoomed photo is 75vw wide without fixed-height shrinking', () => {
  assert.match(component, /className="aw-large-photo"/);
  assert.match(component, /data-zoom-view="viewport"/);
  assert.match(styles, /\.aw-large-photo-image img\s*\{[^}]*width:75vw[^}]*height:auto[^}]*max-height:none[^}]*object-fit:contain/);
  assert.match(styles, /\.aw-photo-zoom-dialog\s*\{[^}]*overflow:auto/);
  assert.doesNotMatch(styles, /75d?vh/);
});

test('zoom reset isolates its native dialog from the underlying envelope', () => {
  assert.match(component, /data-aw-native-zoom-dialog="true"/);
  assert.match(component, /stopPropagation\(\)/);
  assert.match(component, /onCancel/);
  assert.match(component, /event\.target === event\.currentTarget\) onReset\(\)/);
  assert.match(component, /lockAchievementScroll\(\)/);
  assert.match(component, /achievementScrollLocks === 0/);
});
