import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../client/src/editorial/Awards.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../client/src/editorial/awards.css', import.meta.url), 'utf8');

test('achievement photos cannot navigate to original images or open new tabs', () => {
  assert.doesNotMatch(component, /<a(?:\s|>)/);
  assert.doesNotMatch(component, /target\s*=\s*["']_blank["']|window\.open\s*\(/);
  assert.doesNotMatch(component, /OPEN ORIGINAL|Open original photo|Click a photo to open/);
});

test('achievement envelopes remain inline without full-screen dialogs or body scroll locks', () => {
  assert.doesNotMatch(component, /<dialog(?:\s|>)|\.showModal\s*\(|requestFullscreen\s*\(|createPortal\s*\(/);
  assert.doesNotMatch(component, /body\.style\.(?:position|overflow)\s*=/);
  assert.doesNotMatch(styles, /position\s*:\s*fixed|(?:max-)?height\s*:\s*100(?:s|d)?vh/);
});

test('photo containment and reduced-motion support remain explicit', () => {
  assert.match(styles, /object-fit\s*:\s*contain/);
  assert.match(styles, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(component, /aria-expanded/);
  assert.match(component, /Math\.max\(3,\s*paths\.length\)/);
});
