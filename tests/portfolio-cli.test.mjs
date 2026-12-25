import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Exercise the same TypeScript modules used by React, with no server, browser, or test-only copy.
const root = fileURLToPath(new URL('../', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'kv-cli-test-'));
after(() => rmSync(out, { recursive: true, force: true }));
const require = createRequire(import.meta.url);
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  '--outDir', out, '--rootDir', 'client/src', '--target', 'ES2022', '--module', 'CommonJS',
  '--skipLibCheck', '--strict', 'client/src/cli/session.ts',
], { cwd: root, stdio: 'inherit' });
const { runCommand, completeCommand, projectSlug } = require(join(out, 'cli/engine.js'));
const { initialSession, sessionReducer } = require(join(out, 'cli/session.js'));
const { projects, github, getReview, byReadmeEvidence } = require(join(out, 'data/projects.js'));
const actions = result => result.blocks.flatMap(block => block.actions ?? []);
const text = result => result.blocks.flatMap(block => [block.heading, block.text, ...(block.actions ?? []).map(a => a.label)]).filter(Boolean).join('\n');
const run = (state, raw) => sessionReducer(state, { type: 'run', raw });
const last = state => state.entries.at(-1).result;

for (const command of ['projects', 'Kartikey projects', '  kArTiKeY   PROJECTS ']) {
  test(`${command.trim()}: ten concise projects without link clutter`, () => {
    const result = runCommand(command, null);
    assert.equal(actions(result).length, 0);
    for (const p of projects) {
      assert.ok(text(result).toLowerCase().includes(p.name.toLowerCase()), p.name);
      assert.ok(text(result).includes(projectSlug(p)), projectSlug(p));
    }
  });
}

test('namespaced profile commands return concise profile and skills without links', () => {
  const about = runCommand('Kartikey about', null);
  const skills = runCommand('Kartikey skills', null);
  assert.match(text(about), /Kartikey Varshney/i);
  assert.match(text(skills), /computer vision/i);
  assert.equal(actions(about).length, 0);
  assert.equal(actions(skills).length, 0);
});

test('no current project: concise hint and does not quietly invent a selection', () => {
  for (const command of ['this', 'Kartikey projects this', 'more about that']) {
    const r = runCommand(command, null);
    assert.equal(r.selectedRepo, undefined);
    assert.ok(r.error);
    assert.match(text(r), /project/i);
    assert.equal(actions(r).length, 0);
  }
});

for (const [i, p] of projects.entries()) {
  test(`address ${p.name} by display name, repo, slug and number with concise summary + stack`, () => {
    for (const target of [p.name, p.repo, projectSlug(p), String(i + 1).padStart(2, '0')]) {
      const r = runCommand(`Kartikey projects ${target}`, null);
      assert.equal(r.selectedRepo, p.repo, target);
      const output = text(r);
      assert.ok(output.includes(p.concept), `${target} concept`);
      assert.ok(output.includes(`Stack: ${p.stack.join(' · ')}`), `${target} stack`);
      assert.equal(actions(r).length, 0);
      assert.ok(!output.includes('https://'), `${target} should not print links`);
    }
  });
}

test('linked workflow: select, inspect current project and drill down concisely', () => {
  const p = projects[0];
  let s = run(initialSession, `projects ${projectSlug(p)}`);
  for (const cmd of ['this', 'Kartikey projects this', 'more about that']) {
    s = run(s, cmd);
    assert.equal(s.selectedRepo, p.repo);
    const output = text(last(s));
    assert.ok(output.includes(p.name));
    assert.ok(output.includes(p.concept));
    assert.ok(output.includes(p.stack[0]));
    assert.equal(actions(last(s)).length, 0);
  }
  for (const facet of ['stack', 'pipeline', 'languages', 'links', 'credits', 'rating']) {
    s = run(s, `Kartikey projects this ${facet}`);
    assert.ok(!last(s).error, facet);
    assert.equal(actions(last(s)).length, 0, facet);
  }
  assert.ok(text(runCommand(`projects ${projectSlug(p)} links`, null)).includes(github(p)));
});

test('gallery handoff and direct masthead launch preserve the same active project', () => {
  const p = projects.find(item => item.repo === 'CampusConnect');
  let s = sessionReducer(initialSession, { type: 'select', repo: p.repo });
  s = sessionReducer(s, { type: 'launch' });
  assert.equal(s.focusRequest, 1);
  assert.equal(s.entries.length, 0);
  s = sessionReducer(s, { type: 'launch', repo: p.repo });
  assert.equal(s.focusRequest, 2);
  assert.equal(s.entries.at(-1).command, 'Kartikey projects this');
  assert.ok(text(last(s)).includes(p.concept));
  assert.ok(text(last(s)).includes(p.stack[0]));
});

test('ordinary shell operations never silently replace the working project', () => {
  let s = run(initialSession, 'projects vsense');
  for (const command of ['projects', 'not-a-command', 'projects no-such-build']) {
    s = run(s, command);
    assert.equal(s.selectedRepo, projects[0].repo);
    if (command !== 'projects') assert.ok(last(s).error);
  }
  s = run(s, 'clear');
  assert.equal(s.entries.length, 0);
  assert.equal(s.selectedRepo, projects[0].repo);
  s = run(s, 'history');
  assert.match(text(last(s)), /projects vsense/i);
  assert.equal(run(s, '   '), s);
});

test('completions navigate the namespace, multiword project addresses and facets', () => {
  const candidates = raw => completeCommand(raw).map(c => c.toLowerCase());
  assert.ok(candidates('Karti').some(c => c.startsWith('kartikey')));
  assert.ok(candidates('Kartikey projects v').some(c => c.includes('vsense')));
  assert.ok(candidates('projects this ').some(c => c.endsWith('pipeline')));
  assert.ok(candidates('projects this l').some(c => c.endsWith('languages')));
});

test('search returns matching projects with stack and no links; invalid input is inert', () => {
  const result = runCommand('search Kotlin', null);
  assert.ok(!result.error);
  assert.match(text(result), /VSense/);
  assert.match(text(result), /Stack:/);
  assert.equal(actions(result).length, 0);
  const unknown = runCommand('<script>alert(1)</script>', null);
  assert.ok(unknown.error);
  assert.equal(actions(unknown).length, 0);
});

test('more about that follows a profile/skill topic while this remembers the selected project', () => {
  let s = run(initialSession, 'projects smart-blind-stick');
  s = run(s, 'Kartikey about');
  s = run(s, 'more about that');
  assert.match(text(last(s)), /SSMRV PU College/);
  s = run(s, 'Kartikey skills');
  s = run(s, 'more about that');
  assert.match(text(last(s)), /Stack:/);
  s = run(s, 'Kartikey projects this');
  assert.equal(last(s).selectedRepo, 'blind_stick');
});

test('virtual hierarchy supports home, dot paths, parents and absolute paths', () => {
  let s = run(initialSession, 'pwd');
  assert.equal(s.cwd, '~');
  assert.equal(text(last(s)), '/home/kartikey');
  s = run(s, 'ls');
  assert.match(text(last(s)), /projects\//);
  assert.match(text(last(s)), /about\.md/);
  s = run(s, 'cd projects');
  assert.equal(s.cwd, '~/projects');
  s = run(s, 'ls .');
  for (const p of projects) assert.ok(text(last(s)).includes(`${projectSlug(p)}/`));
  s = run(s, 'cd vsense');
  assert.equal(s.cwd, '~/projects/vsense');
  assert.equal(s.selectedRepo, projects[0].repo);
  s = run(s, 'pwd');
  assert.equal(text(last(s)), '/home/kartikey/projects/vsense');
  s = run(s, 'cd .');
  assert.equal(s.cwd, '~/projects/vsense');
  s = run(s, 'cd ..');
  assert.equal(s.cwd, '~/projects');
  assert.equal(s.selectedRepo, projects[0].repo);
  s = run(s, 'cd ~');
  assert.equal(s.cwd, '~');
  s = run(s, 'cd ..');
  assert.equal(s.cwd, '/home');
  s = run(s, 'cd ../../..');
  assert.equal(s.cwd, '/');
  s = run(s, 'cd /home/kartikey/projects/vsense');
  assert.equal(s.cwd, '~/projects/vsense');
  s = run(s, 'cd');
  assert.equal(s.cwd, '~');
  s = run(s, 'Kartikey cd ~/projects/smart-blind-stick');
  assert.equal(s.cwd, '~/projects/smart-blind-stick');
});

test('project docs are concise and reading never navigates', () => {
  let s = run(initialSession, 'cd projects/vsense');
  s = run(s, 'ls');
  for (const doc of ['README.md', 'SUMMARY.md', 'STACK.md', 'PIPELINE.md', 'LANGUAGES.md', 'LINKS.md', 'CREDITS.md', 'RATING.md']) {
    assert.ok(text(last(s)).includes(doc), doc);
    const r = runCommand(`cat ${doc}`, s.selectedRepo, [], null, s.cwd);
    assert.ok(!r.error, doc);
    assert.ok(text(r).length > 0, doc);
    assert.equal(r.selectedRepo, undefined);
    assert.equal(r.cwd, undefined);
    assert.equal(actions(r).length, 0, doc);
  }
  s = run(s, 'cat README.md');
  assert.ok(text(last(s)).includes(projects[0].concept));
  assert.ok(text(last(s)).includes(projects[0].stack[0]));
  s = run(s, 'cat stack.md');
  assert.ok(text(last(s)).includes(projects[0].stack[0]));
  s = run(s, 'cat ../plattar/SUMMARY.md');
  assert.ok(text(last(s)).includes(projects.find(item => item.name === 'plattAR').concept));
  assert.equal(s.cwd, '~/projects/vsense');
  assert.equal(s.selectedRepo, projects[0].repo);
  for (const [doc, expected] of [['README.md', /virtual portfolio tree/i], ['about.md', /Kartikey Varshney/], ['skills.md', /skills/i], ['contact.md', /@/]]) {
    const r = runCommand(`cat /home/kartikey/${doc}`, null);
    assert.ok(!r.error, doc);
    assert.match(text(r), expected);
  }
});

test('invalid virtual paths and unsupported shell syntax leave cwd and context intact', () => {
  const base = run(initialSession, 'projects vsense');
  for (const command of ['cd missing', 'cd /etc', 'cd ~someone', 'cd README.md', 'cd README.md/..', 'cd ../missing/../plattar', 'ls missing', 'cat .', 'cat missing.md', 'cat README.md/', 'cat', 'pwd extra', 'cd a b', 'ls -la', 'cat README.md > file', 'cd ..; pwd']) {
    const s = run(base, command);
    assert.ok(last(s).error, command);
    assert.equal(s.cwd, base.cwd, command);
    assert.equal(s.selectedRepo, base.selectedRepo, command);
    assert.equal(s.followUp, base.followUp, command);
  }
});

test('gallery selection, direct launch and contextual dossiers synchronize cwd', () => {
  let s = sessionReducer(initialSession, { type: 'select', repo: projects[0].repo });
  assert.equal(s.cwd, '~/projects/vsense');
  assert.equal(s.entries.length, 0);
  s = sessionReducer(s, { type: 'launch' });
  assert.equal(s.cwd, '~/projects/vsense');
  s = run(s, 'cd ..');
  assert.equal(s.cwd, '~/projects');
  s = run(s, 'projects this');
  assert.equal(s.cwd, '~/projects/vsense');
  s = sessionReducer(s, { type: 'launch', repo: 'plattAR---AR-Menu-Service' });
  assert.equal(s.cwd, '~/projects/plattar');
  assert.equal(s.entries.at(-1).cwd, '~/projects/vsense');
  assert.equal(sessionReducer(s, { type: 'select', repo: 'not-a-repo' }), s);
});

test('entry cwd snapshots survive navigation and gallery changes; clear retains live cwd', () => {
  let s = run(initialSession, 'cd projects/vsense');
  s = run(s, 'cat README.md');
  s = run(s, 'cd ..');
  s = run(s, 'cd plattar');
  const snapshots = ['~', '~/projects/vsense', '~/projects/vsense', '~/projects'];
  assert.deepEqual(s.entries.map(entry => entry.cwd), snapshots);
  s = sessionReducer(s, { type: 'select', repo: 'blind_stick' });
  assert.deepEqual(s.entries.map(entry => entry.cwd), snapshots);
  s = run(s, 'clear');
  assert.equal(s.entries.length, 0);
  assert.equal(s.cwd, '~/projects/smart-blind-stick');
  assert.equal(s.selectedRepo, 'blind_stick');
  s = run(s, 'pwd');
  assert.equal(s.entries.at(-1).cwd, '~/projects/smart-blind-stick');
});

test('navigation preserves topic escalation and help explains commands concisely', () => {
  let s = run(initialSession, 'projects vsense');
  s = run(s, 'about');
  s = run(s, 'cd ~');
  s = run(s, 'more about that');
  assert.match(text(last(s)), /SSMRV PU College/);
  assert.equal(s.cwd, '~');
  s = run(s, 'this');
  assert.equal(s.cwd, '~/projects/vsense');
  for (const command of ['projects', 'ls', 'pwd', 'cat README.md', 'search Kotlin', 'history', 'help']) {
    s = run(s, command);
    assert.equal(s.cwd, '~/projects/vsense', command);
    assert.equal(s.selectedRepo, projects[0].repo, command);
  }
  assert.match(text(runCommand('help shell', null)), /keeps selection/);
  assert.match(text(runCommand('help', null)), /pwd \/ ls/);
});

test('path completion is cwd-aware, namespaced and backwards compatible', () => {
  assert.ok(completeCommand('pw').includes('pwd'));
  assert.ok(completeCommand('cd pro').includes('cd projects/'));
  assert.ok(completeCommand('cd ~/projects/v').includes('cd ~/projects/vsense/'));
  assert.ok(completeCommand('cd /home/kartikey/projects/v').includes('cd /home/kartikey/projects/vsense/'));
  assert.ok(completeCommand('cd v', '~/projects').includes('cd vsense/'));
  assert.ok(completeCommand('cat R', '~/projects/vsense').includes('cat README.md'));
  assert.ok(completeCommand('cat ../plattar/S', '~/projects/vsense').includes('cat ../plattar/STACK.md'));
  assert.ok(completeCommand('Kartikey cat R', '~/projects/vsense').includes('Kartikey cat README.md'));
  assert.ok(completeCommand('ls ~/projects/v').includes('ls ~/projects/vsense/'));
  assert.ok(!completeCommand('cd R', '~/projects/vsense').some(value => value.includes('README')));
  assert.deepEqual(completeCommand('cat /etc/'), []);
  assert.ok(completeCommand('projects this p').includes('projects this pipeline'));
});

test('the archive pins the requested picks and then ranks all other README reviews consistently', () => {
  assert.deepEqual(projects.slice(0, 3).map(p => p.name), ['VSense', 'Campus Connect', 'SME Growth Advisor']);
  assert.deepEqual(projects.slice(3).map(p => [p.name, getReview(p)?.score]), [
    ['Agentic Evolution', 10], ['CrimeGraph AI', 10], ['Smart Blind Stick', 9], ['Vyapaar AI', 9], ['plattAR', 8], ['Workforce Intelligence', 8], ['Pothole Detection', 7],
  ]);
  assert.deepEqual(projects.slice(3), [...projects.slice(3)].sort(byReadmeEvidence));
  for (const p of projects) {
    const r = getReview(p);
    assert.ok(r, `Missing full README assessment for ${p.repo}`);
    assert.equal(r.score, r.userValue + r.design + r.reproduce + r.validation);
    assert.ok(r.score >= 0 && r.score <= 10);
    const rating = runCommand(`projects ${projectSlug(p)} rating`, null);
    assert.ok(text(rating).includes(`README ${r.score}/10`));
    assert.equal(actions(rating).length, 0);
    assert.ok(text(runCommand(`cat ~/projects/${projectSlug(p)}/RATING.md`, null)).includes(r.why));
  }
  assert.equal(runCommand('projects v-sense', null).selectedRepo, 'Vsence');
});

test('skill queries return concise summaries and stacks without assigning unrelated hardware builds', () => {
  for (const [term, expectedProject] of [['app development', 'VSense'], ['XR', 'plattAR'], ['Raspberry Pi', 'Smart Blind Stick']]) {
    const r = runCommand(`Kartikey skills ${term}`, null);
    assert.ok(!r.error, term);
    assert.ok(text(r).includes('Stack:'), term);
    assert.ok(text(r).includes(expectedProject), term);
    assert.equal(actions(r).length, 0, term);
  }
  const arduino = runCommand('Kartikey skills Arduino UNO Q', null);
  assert.ok(!arduino.error);
  assert.match(text(arduino), /self[- ]reported/i);
  assert.ok(!text(arduino).includes('Smart Blind Stick'));
  assert.equal(actions(arduino).length, 0);
});

test('podium totals derive from the canonical award ranks including Top 5', () => {
  const { honors, honorCounts } = require(join(out, 'editorial/studioData.js'));
  for (const rank of ['1st', '2nd', '3rd', 'Top 5', 'Winner']) {
    assert.equal(honorCounts[rank] || 0, honors.filter(honor => honor.rank === rank).length);
  }
  assert.equal(Object.values(honorCounts).reduce((sum, count) => sum + count, 0), honors.length);
  assert.deepEqual(['1st','2nd','3rd','Top 5'].map(rank => honorCounts[rank]), [4,3,2,1]);
});

test('latest ATME victory remains a winner record without inventing its exact numbered rank', () => {
  const { honors, honorCounts } = require(join(out, 'editorial/studioData.js'));
  const latest = honors.find(honor => honor.latest);
  assert.equal(latest.id, 'atme-mysuru');
  assert.equal(latest.event, 'Tech Avishkar 3.0');
  assert.equal(latest.detail, 'ATME College of Engineering · Mysuru');
  assert.equal(latest.rank, 'Winner');
  assert.equal(honorCounts.Winner, 1);
});
