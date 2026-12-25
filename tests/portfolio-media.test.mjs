import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { collectPortfolioMedia, portfolioMediaPlugin } from '../scripts/portfolio-media.mjs';

const root = mkdtempSync(path.join(tmpdir(), 'portfolio-media-'));
after(() => rmSync(root, { recursive: true, force: true }));
function put(name, content='unchanged original content') { const filename = path.join(root,name); mkdirSync(path.dirname(filename), {recursive:true}); writeFileSync(filename,content); }

test('empty folders produce a usable empty index, not fake photos or documents', () => {
  assert.deepEqual(collectPortfolioMedia(path.join(root,'missing')), {achievements:{},documents:{resume:[],cv:[]}});
});
test('all supported photos are discovered per achievement in natural filename order', () => {
  for(const file of ['10-wide.JPG','2-portrait.webp','01-event photo.png','3-extra.avif','4-clip.gif','README.md','.hidden.jpg','unsupported.svg']) put(`achievements/atme-mysuru/${file}`);
  assert.deepEqual(collectPortfolioMedia(root).achievements['atme-mysuru'], ['achievements/atme-mysuru/01-event%20photo.png','achievements/atme-mysuru/2-portrait.webp','achievements/atme-mysuru/3-extra.avif','achievements/atme-mysuru/4-clip.gif','achievements/atme-mysuru/10-wide.JPG']);
});
test('drop-in résumé and CV filenames can be arbitrary and remain URL safe', () => {
  put('documents/resume/Kartikey Resume #1.pdf'); put('documents/cv/Full-CV.DOCX'); put('documents/cv/README.md');
  assert.deepEqual(collectPortfolioMedia(root).documents, {resume:['documents/resume/Kartikey%20Resume%20%231.pdf'],cv:['documents/cv/Full-CV.DOCX']});
});
test('adding photos after initial indexing is picked up without editing a manifest', () => {
  const before=collectPortfolioMedia(root).achievements['atme-mysuru'].length;
  put('achievements/atme-mysuru/11-new.jpg');
  assert.equal(collectPortfolioMedia(root).achievements['atme-mysuru'].length, before+1);
});
test('discovery does not modify or recompress original image bytes', () => {
  const before=readFileSync(path.join(root,'achievements/atme-mysuru/10-wide.JPG'));
  collectPortfolioMedia(root);
  assert.deepEqual(readFileSync(path.join(root,'achievements/atme-mysuru/10-wide.JPG')),before);
});
test('production builds emit the same automatically generated media index', () => {
  let asset;
  portfolioMediaPlugin(root).generateBundle.call({emitFile(value){asset=value;}});
  assert.equal(asset.fileName,'portfolio-media.json');
  assert.deepEqual(JSON.parse(asset.source),collectPortfolioMedia(root));
});
