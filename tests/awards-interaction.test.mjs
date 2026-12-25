import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../client/src/editorial/Awards.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../client/src/editorial/awards.css', import.meta.url), 'utf8');

test('achievement photos cannot navigate to original images or open new tabs', () => {
  assert.doesNotMatch(component, /<a(?:\s|>)/);
  assert.doesNotMatch(component, /target\s*=\s*["']_blank["']|window\.open\s*\(/);
  assert.doesNotMatch(component, /OPEN ORIGINAL|Open original photo|Click a photo to open/);
  assert.doesNotMatch(component, /requestFullscreen\s*\(/);
});

test('highlighted hackathons retain inline panels while archived records use an accessible overlay', () => {
  assert.match(component, /selectedPodium\s*&&/);
  assert.match(component, /selectedArchive\s*&&/);
  assert.match(component, /aw-inline-panel/);
  assert.match(component, /<dialog(?:\s|>)/);
  assert.match(component, /\.showModal\s*\(/);
  assert.match(component, /aria-labelledby/);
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
