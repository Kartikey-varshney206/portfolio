import { projects, github, getReview, projectNumber as id, type Project } from "../data/projects";
import { domains, honors, timeline, snapshot, studioProfile } from "../editorial/studioData";
import { evidenceProject, selfReportedMatch, skillMatches } from "../editorial/skillData";
import { completeVirtualPath, directoryChildren, displayDirectory, projectDirectory, projectSlug, resolveVirtualPath } from "./directory";
export { projectSlug } from "./directory";

export type CliAction = { label: string; command: string } | { label: string; href: string };
export type CliBlock = { heading?: string; text?: string; actions?: CliAction[] };
export type CliResult = { blocks: CliBlock[]; selectedRepo?: string; cwd?: string; clear?: boolean; error?: boolean; followUp?: string };

function normalize(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

type Token = { value: string; quoted: boolean };
function tokenize(raw: string): { tokens: Token[]; unfinished: boolean } {
  const tokens: Token[] = [];
  let value = "", quote = "", quoted = false, active = false;
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (char === "\\" && i + 1 < raw.length && /["'\\\s]/.test(raw[i + 1])) {
      value += raw[++i]; active = true; continue;
    }
    if (quote) {
      if (char === quote) quote = "";
      else value += char;
    } else if (char === '"' || char === "'") {
      quote = char; quoted = true; active = true;
    } else if (/\s/.test(char)) {
      if (active) tokens.push({ value, quoted });
      value = ""; quoted = false; active = false;
    } else {
      value += char; active = true;
    }
  }
  if (active) tokens.push({ value, quoted });
  return { tokens, unfinished: Boolean(quote) };
}

const sections = ["stack", "pipeline", "languages", "links", "credits", "rating"] as const;
type Section = typeof sections[number];
const isSection = (value: string): value is Section => sections.some(section => section === value);
const fail = (text: string): CliResult => ({ error: true, blocks: [{ text }] });

function resolveProject(query: string): Project[] {
  const trimmed = query.trim();
  if (/^\d+$/.test(trimmed)) {
    const index = Number(trimmed) - 1;
    return projects[index] ? [projects[index]] : [];
  }
  const key = normalize(trimmed);
  if (!key) return [];
  const exact = projects.filter(p => [projectSlug(p), normalize(p.repo)].some(alias => alias.replaceAll("-", "") === key.replaceAll("-", "")));
  if (exact.length) return exact;
  return projects.filter(p => [projectSlug(p), normalize(p.repo)].some(value => value.includes(key)));
}

function sectionBlock(p: Project, section: Section): CliBlock {
  switch (section) {
    case "stack": return { text: `Stack: ${p.stack.join(" · ")}` };
    case "pipeline": return { text: p.pipeline.map((step, i) => `${i + 1}. ${step}`).join("\n") };
    case "languages": {
      const total = Object.values(p.languages).reduce((sum, bytes) => sum + bytes, 0);
      return { text: Object.entries(p.languages)
        .sort((a, b) => b[1] - a[1])
        .map(([language, bytes]) => `${language} ${total ? (bytes / total * 100).toFixed(1) : "0.0"}%`)
        .join(" · ") };
    }
    case "rating": {
      const review = getReview(p);
      return review
        ? { text: `README ${review.score}/10 — ${review.why}` }
        : { text: "README rating unavailable." };
    }
    case "credits": return { text: p.credit || "Original repository by Kartikey Varshney." };
    case "links": return { text: github(p) };
  }
}

function dossier(p: Project, section?: Section): CliResult {
  const blocks: CliBlock[] = section
    ? [{ heading: `${id(p)} / ${p.name}`, ...sectionBlock(p, section) }]
    : [{
        heading: `${id(p)} / ${p.name} — ${p.domain}`,
        text: `${p.concept}\nStack: ${p.stack.join(" · ")}`,
      }];
  return { selectedRepo: p.repo, cwd: projectDirectory(p), followUp: "projects this", blocks };
}

function listing(items: readonly Project[] = projects, heading = `Projects (${items.length})`): CliResult {
  const width = Math.max(...items.map(p => p.name.length), 14);
  const rows = items.map(p => `${id(p)}  ${p.name.padEnd(width)}  ${p.note} [${projectSlug(p)}]`);
  return {
    followUp: "projects",
    blocks: [{ heading, text: `${rows.join("\n")}\n\nRun: projects <01..10 | slug>` }],
  };
}

function requireProject(): CliResult {
  return fail("No project selected. Run: projects <01..10 | slug> (e.g. projects vsense).");
}

function projectCommand(tokens: Token[], selectedRepo: string | null): CliResult {
  if (!tokens.length) return listing();
  let section: Section | undefined;
  const targetTokens = [...tokens];
  const last = targetTokens[targetTokens.length - 1];
  if (targetTokens.length > 1 && !last.quoted && isSection(last.value.toLowerCase())) {
    section = last.value.toLowerCase() as Section;
    targetTokens.pop();
  }
  const target = targetTokens.map(token => token.value).join(" ");
  if (["this", "that"].includes(target.toLowerCase())) {
    const selected = projects.find(p => p.repo.toLowerCase() === selectedRepo?.toLowerCase());
    return selected ? dossier(selected, section) : requireProject();
  }
  const matches = resolveProject(target);
  if (matches.length === 1) return dossier(matches[0], section);
  if (matches.length > 1) return fail(`Multiple matches for “${target}”: ${matches.map(p => projectSlug(p)).join(", ")}.`);
  return fail(`No project matches “${target}”. Run projects to see all ${projects.length}.`);
}

function skillBlock(domain: typeof domains[number], query = ""): CliBlock {
  const reported = selfReportedMatch(domain, query);
  if (reported) {
    return { heading: `${reported.technology} (self-reported)`, text: reported.detail };
  }
  const related = domain.projects.flatMap(evidence => {
    const project = evidenceProject(evidence);
    return project ? [project.name] : [];
  });
  const extras = (domain.selfReported ?? []).map(item => `${item.technology} (self-reported)`);
  const lines = [
    domain.note,
    `Stack: ${domain.technologies.join(" · ")}`,
    ...(related.length ? [`Projects: ${related.join(" · ")}`] : []),
    ...(extras.length ? [`Also: ${extras.join(" · ")}`] : []),
  ];
  return { heading: `${domain.label} / ${domain.name}`, text: lines.join("\n") };
}

function skillsSummary(): CliResult {
  const rows = domains.map(domain => `${domain.label}  ${domain.name} — ${domain.note}\n    Stack: ${domain.technologies.join(" · ")}`);
  return {
    followUp: "skills evidence",
    blocks: [{ heading: `Skills (${domains.length} domains)`, text: `${rows.join("\n")}\n\nRun: skills <domain | tech>` }],
  };
}

function help(topic = ""): CliResult {
  if (["shell", "pwd", "ls", "cd", "cat"].includes(topic)) {
    return {
      blocks: [{
        heading: "Shell navigation",
        text: [
          "pwd — current virtual path (~ is /home/kartikey)",
          "ls [path] — list folders and documents",
          "cd [path] — move into ~/projects/<slug> (selects project); cd .. keeps selection for this",
          "cat <file> — read README.md, STACK.md, PIPELINE.md, about.md, skills.md",
        ].join("\n"),
      }],
    };
  }
  if (topic && !["projects", "project", "skills", "search"].includes(topic)) {
    return fail(`No help topic “${topic}”. Try: help, help projects, help skills, help search, help shell.`);
  }
  if (topic === "projects" || topic === "project") {
    return {
      blocks: [{
        heading: "Project commands",
        text: [
          "projects — list all 10 projects",
          "projects <01..10 | slug | name> — summary + stack for a project",
          "this / Kartikey projects this — inspect current project",
          "projects <target> [stack|pipeline|languages|rating|credits] — inspect one detail",
        ].join("\n"),
      }],
    };
  }
  if (topic === "skills") {
    return {
      blocks: [{
        heading: "Skill commands",
        text: "skills — list all 7 skill domains and stacks\nskills <domain | tech> — inspect one skill (e.g. skills XR, skills Android, skills Hardware, skills Arduino UNO Q)",
      }],
    };
  }
  if (topic === "search") {
    return { blocks: [{ heading: "Search", text: "search <query> — filter projects and skills by keyword (e.g. search Kotlin, search vision)." }] };
  }
  return {
    blocks: [{
      heading: "Commands",
      text: [
        "projects [01..10|slug] — list projects or view summary + stack",
        "this / more about that — inspect selected project or latest topic",
        "skills [domain|tech]   — skill domains and stacks",
        "about / timeline       — concise background and education",
        "search <query>         — find matching projects and skills",
        "awards / stats / contact — honors, snapshot, contact details",
        "pwd / ls / cd / cat    — virtual filesystem navigation",
        "history / clear / help — session controls (optional prefix: Kartikey)",
      ].join("\n"),
    }],
  };
}

/** Pure interpretation only. Missing selectedRepo means preserve the caller's selection. */
export function runCommand(raw: string, selectedRepo: string | null, history: readonly string[] = [], followUp: string | null = null, cwd = "~"): CliResult {
  const parsed = tokenize(raw);
  if (parsed.unfinished) return fail('Unclosed quote. Example: projects "Smart Blind Stick" stack.');
  const tokens = [...parsed.tokens];
  if (tokens[0]?.value.toLowerCase() === "kartikey") tokens.shift();
  if (!tokens.length) return raw.trim() ? help() : { blocks: [] };
  const verb = tokens.shift()!.value.toLowerCase();
  const args = tokens.map(token => token.value).join(" ");
  const lower = args.toLowerCase();

  if (["pwd", "ls", "cd", "cat"].includes(verb)) {
    if ((verb === "pwd" && tokens.length) || tokens.length > 1 || (verb === "cat" && !tokens.length)) {
      return fail(`Usage: ${verb}${verb === "pwd" ? "" : verb === "cat" ? " <document>" : " [path]"}.`);
    }
    const resolved = resolveVirtualPath(verb === "pwd" ? "." : tokens[0]?.value ?? (verb === "cd" ? "~" : "."), cwd);
    if (resolved.error) return fail(resolved.error);
    const node = resolved.node!;
    if (verb === "pwd") return { blocks: [{ text: node.path }] };
    if (verb === "cd") {
      if (node.kind !== "directory") return fail(`Not a directory: ${args}`);
      return { cwd: displayDirectory(node.path), ...(node.project ? { selectedRepo: node.project.repo, followUp: "projects this" } : {}), blocks: [] };
    }
    if (verb === "ls") {
      const children = node.kind === "file" ? [node.document!] : directoryChildren(node.path).map(name => {
        const child = resolveVirtualPath(`${node.path}/${name}`).node;
        return name + (child?.kind === "directory" ? "/" : "");
      });
      return { blocks: [{ heading: displayDirectory(node.path), text: children.join("   ") }] };
    }
    if (node.kind !== "file") return fail(`Is a directory: ${args}.`);
    if (node.project) {
      const facet = node.document!.replace(/\.md$/i, "").toLowerCase();
      const content = dossier(node.project, isSection(facet) ? facet : undefined);
      return { blocks: content.blocks };
    }
    const homeCommand = ({ "about.md": "about", "skills.md": "skills", "contact.md": "contact" } as Record<string, string>)[node.document!];
    return {
      blocks: homeCommand
        ? runCommand(homeCommand, selectedRepo).blocks
        : [{ heading: "README.md", text: "Kartikey Varshney — virtual portfolio tree. Use ls, cd projects/<slug>, and cat README.md." }],
    };
  }

  if (verb === "projects" || verb === "project") return projectCommand(tokens, selectedRepo);
  if (verb === "this" || verb === "that") return projectCommand([{ value: "this", quoted: false }, ...tokens], selectedRepo);
  if (verb === "more" && (!lower || lower === "about that")) {
    const next = followUp?.trim();
    if (next && !/^(?:kartikey\s+)?more(?:\s|$)/i.test(next)) return runCommand(next, selectedRepo, history, null, cwd);
    return projectCommand([{ value: "this", quoted: false }], selectedRepo);
  }
  if (verb === "help") return help(lower);

  if (verb === "search") {
    if (!args.trim()) return fail("Usage: search <query> (e.g. search Kotlin, search vision).");
    const words = normalize(args).split("-").filter(Boolean);
    if (!words.length) return fail("Enter a keyword to search, e.g. search Kotlin.");
    const items = projects.filter(p => {
      const text = normalize([p.name, p.repo, p.domain, p.note, p.concept, ...p.stack, ...p.pipeline, ...Object.keys(p.languages), p.credit || ""].join(" "));
      return words.every(word => text.includes(word));
    });
    const skills = domains.filter(domain => skillMatches(domain, args));
    if (!items.length && !skills.length) return fail(`No matches for “${args}”.`);
    const blocks: CliBlock[] = [];
    if (items.length) {
      blocks.push({
        heading: `Projects matching “${args}”`,
        text: items.map(p => `${id(p)}  ${p.name} — ${p.note}\n    Stack: ${p.stack.join(" · ")}`).join("\n"),
      });
    }
    blocks.push(...skills.map(domain => skillBlock(domain, args)));
    return { followUp: `search ${JSON.stringify(args)}`, blocks };
  }

  if (verb === "skills") {
    if (!args) return skillsSummary();
    const evidence = lower === "evidence";
    const matched = evidence
      ? domains
      : /^\d+$/.test(args)
        ? domains.filter((_, i) => i === Number(args) - 1)
        : domains.filter(domain => skillMatches(domain, args));
    return matched.length
      ? { followUp: "skills evidence", blocks: matched.map(domain => skillBlock(domain, evidence ? "" : args)) }
      : fail(`No skill matches “${args}”. Run skills to see all domains.`);
  }

  if (verb === "open") {
    if (!tokens.length || !["github", "linkedin", "email"].includes(tokens[0].value.toLowerCase())) {
      return fail("Usage: open github [project], open linkedin, or open email.");
    }
    const destination = tokens[0].value.toLowerCase();
    const target = tokens.slice(1).map(token => token.value).join(" ");
    if (destination !== "github" && target) return fail(`open ${destination} does not accept a project.`);
    if (destination === "linkedin") return { blocks: [{ text: studioProfile.socials.linkedin }] };
    if (destination === "email") return { blocks: [{ text: studioProfile.email }] };
    if (target) {
      const matches = ["this", "that"].includes(target.toLowerCase())
        ? projects.filter(p => p.repo.toLowerCase() === selectedRepo?.toLowerCase())
        : resolveProject(target);
      if (matches.length !== 1) return fail(`No single project matches “${target}”.`);
      return { blocks: [{ text: github(matches[0]) }] };
    }
    const current = projects.find(p => p.repo.toLowerCase() === selectedRepo?.toLowerCase());
    return { blocks: [{ text: current ? github(current) : studioProfile.socials.github }] };
  }

  if (args) return fail(`“${verb}” does not take “${args}”. Run help for usage.`);
  switch (verb) {
    case "clear": return { clear: true, blocks: [] };
    case "history": return { blocks: [{ heading: "History", text: history.length ? history.map((entry, index) => `${index + 1}. ${entry}`).join("\n") : "No commands yet." }] };
    case "about": case "whoami": return {
      followUp: "timeline",
      blocks: [{
        heading: "Kartikey Varshney",
        text: [
          "B.E. Computer Science Engineering (AI / ML) — ATME College of Engineering (2024–2028).",
          "Builds AI/ML systems, native Android apps, computer vision tools, web AR/XR experiences, and embedded hardware prototypes.",
        ].join("\n"),
      }],
    };
    case "timeline": return {
      followUp: "timeline",
      blocks: [{
        heading: "Timeline",
        text: timeline.map(entry => `${entry.date}  ${entry.title} — ${entry.subtitle}`).join("\n"),
      }],
    };
    case "stats": return {
      followUp: "stats",
      blocks: [{
        heading: "Snapshot",
        text: `${snapshot.repositories} public repositories (including forks; checked ${snapshot.checkedAt}) · ${projects.length} curated projects.\nCurated source sample: ${snapshot.languageCategories} language categories · ${snapshot.kotlinRepositories} repositories containing Kotlin.`,
      }],
    };
    case "awards": case "honors": return {
      followUp: "awards",
      blocks: [{
        heading: "Honors & awards",
        text: honors.map(award => `${award.rank.padEnd(5)} ${award.event}${"detail" in award && award.detail ? ` (${award.detail})` : ""}`).join("\n"),
      }],
    };
    case "contact": return {
      followUp: "contact",
      blocks: [{
        heading: "Contact",
        text: `Email: ${studioProfile.email}\nGitHub: github.com/Kartikey-varshney206\nLinkedIn: linkedin.com/in/kartikey-varshney-206u`,
      }],
    };
    default: return fail(`Unknown command “${verb}”. Run help for commands.`);
  }
}

/** Returns bounded, full-input replacements. The caller decides how/when to apply them. */
export function completeCommand(raw: string, cwd = "~"): string[] {
  const leading = raw.trimStart();
  const namespaced = /^kartikey\s/i.test(leading);
  const prefix = namespaced ? "Kartikey " : "";
  const input = namespaced ? leading.replace(/^kartikey\s+/i, "") : leading;
  const parsed = tokenize(input);
  const text = input.toLowerCase().replace(/\s+/g, " ");
  const roots = ["help", "help projects", "help skills", "help search", "help shell", "pwd", "ls", "cd", "cat", "projects", "this", "more", "more about that", "about", "whoami", "skills", "skills evidence", "search", "stats", "awards", "honors", "timeline", "contact", "open github", "open linkedin", "open email", "history", "clear"];
  const candidates: string[] = roots.filter(value => value.startsWith(text));
  if (!namespaced && "kartikey".startsWith(text) && text) candidates.push("Kartikey projects", "Kartikey about", "Kartikey skills");
  const tokens = parsed.tokens;
  const verb = tokens[0]?.value.toLowerCase();
  const hasSpace = /\s/.test(input);
  const trailingSpace = /\s$/.test(input);
  if (["cd", "ls", "cat"].includes(verb ?? "") && hasSpace && tokens.length <= 2) {
    const fragment = tokens[1]?.value ?? "";
    candidates.push(...completeVirtualPath(fragment, cwd, verb === "cd").map(path => `${verb} ${path}`));
  }
  if ((verb === "projects" || verb === "project") && hasSpace) {
    const targetTokens = tokens.slice(1);
    const target = targetTokens.map(token => token.value).join(" ");
    const key = normalize(target);
    const base = `${verb} `;
    if (!key || "this".startsWith(key)) candidates.push(`${base}this`);
    for (const p of projects) {
      if (!key || [projectSlug(p), normalize(p.repo), id(p), String(projects.indexOf(p) + 1)].some(value => value.startsWith(key))) candidates.push(`${base}${projectSlug(p)}`);
    }
    for (let end = targetTokens.length; end >= 1; end--) {
      const targetPart = targetTokens.slice(0, end).map(token => token.value).join(" ");
      const isContext = ["this", "that"].includes(targetPart.toLowerCase());
      const exact = projects.find(p => [projectSlug(p), normalize(p.repo), id(p), String(projects.indexOf(p) + 1)].includes(normalize(targetPart)));
      const fragment = targetTokens.slice(end).map(token => token.value).join(" ").toLowerCase();
      if ((isContext || exact) && (end < targetTokens.length || trailingSpace)) {
        const targetName = isContext ? targetPart.toLowerCase() : projectSlug(exact!);
        candidates.push(...sections.filter(section => section.startsWith(fragment)).map(section => `${base}${targetName} ${section}`));
        break;
      }
    }
  }
  if ((verb === "this" || verb === "that") && hasSpace) {
    const fragment = tokens.slice(1).map(token => token.value).join(" ").toLowerCase();
    candidates.push(...sections.filter(section => section.startsWith(fragment)).map(section => `${verb} ${section}`));
  }
  if (verb === "skills" && hasSpace) {
    const key = normalize(tokens.slice(1).map(token => token.value).join(" "));
    candidates.push(...Array.from(new Set(domains.flatMap(domain => [domain.name, domain.label, ...domain.aliases, ...domain.technologies, ...(domain.selfReported ?? []).map(item => item.technology)])))
      .filter(value => normalize(value).startsWith(key)).map(value => `skills "${value}"`));
  }
  if (verb === "search" && hasSpace) {
    const key = normalize(tokens.slice(1).map(token => token.value).join(" "));
    const terms = Array.from(new Set([...projects.map(p => p.domain), ...projects.map(p => p.name), ...domains.flatMap(domain => domain.technologies)]));
    candidates.push(...terms.filter(value => normalize(value).startsWith(key)).map(value => `search "${value}"`));
  }
  if (/^open\s+github\s/i.test(input)) {
    const key = normalize(tokens.slice(2).map(token => token.value).join(" "));
    if (!key || "this".startsWith(key)) candidates.push("open github this");
    candidates.push(...projects.filter(p => !key || [projectSlug(p), normalize(p.repo), id(p)].some(value => value.startsWith(key))).map(p => `open github ${projectSlug(p)}`));
  }
  return Array.from(new Set(candidates.map(value => `${prefix}${value}`))).slice(0, 24);
}
