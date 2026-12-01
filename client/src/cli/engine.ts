import { projects, github, getReview, isPinned, projectNumber as id, type Project } from "../data/projects";
import { domains, honors, timeline, snapshot, studioProfile } from "../editorial/studioData";
import { evidenceProject, selfReportedMatch, skillMatches } from "../editorial/skillData";
import { completeVirtualPath, directoryChildren, displayDirectory, projectDirectory, projectSlug, resolveVirtualPath } from './directory';
export { projectSlug } from './directory';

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
const command = (label: string, value: string): CliAction => ({ label, command: value });
const link = (label: string, href: string): CliAction => ({ label, href });
const choose = (p: Project): CliAction => command(p.name, `projects ${projectSlug(p)}`);
const fail = (text: string, actions: CliAction[] = [command("Command guide", "help"), command("Browse projects", "projects")]): CliResult =>
  ({ error: true, blocks: [{ heading: "Try another command", text, actions }] });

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

function projectLinks(p: Project): CliAction[] {
  const actions = [link("View on GitHub", github(p))];
  if (p.repo === "CampusConnect") actions.push(link("Original repository · k-anupam-sharma", "https://github.com/k-anupam-sharma/CampusConnect"));
  return actions;
}

function sectionBlock(p: Project, section: Section): CliBlock {
  switch (section) {
    case "rating": {
      const review = getReview(p);
      return review ? { heading: `README evidence: ${review.score}/10`, text: `${review.why}\n${review.limit}\nProblem & use case ${review.userValue}/2 · Technical design ${review.design}/3 · Reproducibility ${review.reproduce}/3 · Validation evidence ${review.validation}/2`, actions: [link("Read the source README", review.source)] }
        : { heading: "README evidence: not rated", text: "A complete README was not available to assess." };
    }
    case "stack": return { heading: "Stack", text: p.stack.join(" · ") };
    case "pipeline": return { heading: "Simplified pipeline", text: p.pipeline.map((step, i) => `${i + 1}. ${step}`).join("\n") };
    case "languages": {
      const total = Object.values(p.languages).reduce((sum, bytes) => sum + bytes, 0);
      return { heading: "Repository languages", text: Object.entries(p.languages)
        .sort((a, b) => b[1] - a[1])
        .map(([language, bytes]) => `${language}: ${total ? (bytes / total * 100).toFixed(1) : "0.0"}% · ${bytes.toLocaleString("en-US")} bytes`)
        .join("\n") + "\nGitHub-reported source bytes; rounded independently, not a measure of effort or model usage." };
    }
    case "credits": return { heading: "Credits & provenance", text: p.credit || "See the repository and its contributor history for attribution.", actions: projectLinks(p) };
    case "links": return { heading: "Repository links", text: github(p), actions: projectLinks(p) };
  }
}

function dossier(p: Project, section?: Section): CliResult {
  const blocks: CliBlock[] = [{ heading: `${id(p)} / ${p.name}`, text: `${p.domain} · ${p.note}\nCommand slug: ${projectSlug(p)}` }];
  if (section) blocks.push(sectionBlock(p, section));
  else {
    blocks.push({ heading: "Concept", text: p.concept });
    blocks.push(...(["stack", "pipeline", "languages"] as const).map(value => sectionBlock(p, value)));
    if (p.credit) blocks.push(sectionBlock(p, "credits"));
    blocks.push(sectionBlock(p, "links"), sectionBlock(p, "rating"));
    blocks.push({ text: "Details follow repository documentation. Performance and public deployment are not independently verified." });
  }
  blocks.push({ heading: "Explore next", actions: [
    command("Full dossier", `projects ${projectSlug(p)}`),
    ...sections.filter(value => value !== section).map(value => command(value[0].toUpperCase() + value.slice(1), `projects ${projectSlug(p)} ${value}`)),
    command("All projects", "projects"), command(`Related: ${p.domain}`, `search "${p.domain}"`),
  ] });
  return { selectedRepo: p.repo, cwd: projectDirectory(p), followUp: "projects this", blocks };
}

function listing(items: readonly Project[] = projects, heading = "Project archive"): CliResult {
  return { followUp: "projects", blocks: [{ heading, text: `${items.length} ${items.length === 1 ? "project" : "projects"}. The first three archive positions are featured picks; the rest are ordered by README evidence. Choose a dossier by archive ID, name, slug, or repository.`, actions: [command("Project command guide", "help projects")] },
    ...items.map(p => ({ heading: `${id(p)} / ${p.name}`, text: `${isPinned(p) ? "Featured pick · " : ""}${getReview(p)?.score !== undefined ? `README ${getReview(p)!.score}/10` : "README not rated"} · ${p.domain}\n${p.note}\nprojects ${projectSlug(p)}${p.credit ? `\nAttribution: ${p.credit}` : ""}`, actions: [choose(p), link("GitHub", github(p))] }))] };
}

function requireProject(): CliResult {
  return fail("Choose a project first: projects 01, projects smart-blind-stick, or select a dossier below. There is no current project.", projects.map(choose));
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
  if (matches.length > 1) return fail(`“${target}” matches more than one project. Choose one explicitly; your current selection is unchanged.`, matches.map(choose));
  return fail(`No project matches “${target}”. Use an ID from 01 to ${String(projects.length).padStart(2, "0")}, a display name, slug, or repository. Optional sections: ${sections.join(", ")}. Your current selection is unchanged.`);
}

function skillBlock(domain: typeof domains[number], query = ""): CliBlock {
  const reported = selfReportedMatch(domain, query);
  if (reported) {
    return { heading: `${reported.technology} / self-reported`,
      text: `${reported.detail}\nNo curated project is offered as evidence for ${reported.technology}.\n${domain.boundary}`,
      actions: [command("Hardware evidence (separate claims)", "skills Hardware")] };
  }
  const explicit = domain.projects.flatMap(evidence => {
    const project = evidenceProject(evidence);
    return project ? [{ evidence, project }] : [];
  });
  return { heading: `${domain.label} / ${domain.name}`, text: [
    domain.note,
    "Practical capabilities:", ...domain.capabilities.map(item => `• ${item}`),
    `Documented toolkit: ${domain.technologies.join(" · ")}`,
    "Explicit project evidence:", ...explicit.map(({ evidence, project }) => `${project.name}: ${evidence.detail}${project.credit ? `\nAttribution: ${project.credit}` : ""}`),
    ...(domain.selfReported ?? []).map(item => `Self-reported — ${item.technology}: ${item.detail}`),
    `Evidence boundary: ${domain.boundary}`,
  ].join("\n"), actions: explicit.flatMap(({ project }) => [choose(project), ...projectLinks(project)]) };
}

function help(topic = ""): CliResult {
  if (["shell", "pwd", "ls", "cd", "cat"].includes(topic)) return { blocks: [{ heading: "Virtual shell", text: [
    "This is a small, read-only, in-memory portfolio tree, not a repository checkout or operating-system shell.",
    "pwd — absolute virtual path; home is /home/kartikey (displayed as ~ in prompts)",
    "ls [path] — list supported directories and portfolio documents",
    "cd [path] — home by default; supports ., .., ~, ~/projects, relative and absolute paths",
    "cd projects/vsense; then cat README.md — read the curated project dossier (run each command separately)",
    "cat <path> — read one named portfolio document; ls lists the supported names, including SUMMARY.md in each project",
    "Selecting a card or running projects <target> enters ~/projects/<slug>. Entering a project via cd also selects it.",
    "cd .. returns to ~/projects. Navigating up or home keeps the last selected project for this / projects this; those commands re-enter its folder.",
    "ls, cat, pwd and invalid paths do not change cwd or selection. No real files, execution, permissions, globbing or shell operators.",
  ].join("\n") }] };
  if (topic && !["projects", "project", "skills", "search"].includes(topic)) return fail(`No help topic “${topic}”. Try help projects, help skills, help search, or help shell.`);
  if (topic === "projects" || topic === "project") return { blocks: [{ heading: "Project commands", text: [
    "projects — browse all ten projects without changing context",
    "projects <01..10 | slug | display name | repo> — select and read the full dossier",
    'projects "Smart Blind Stick" stack — quoted names and unquoted names both work',
    "projects <target> [stack|pipeline|languages|links|credits|rating] — select and inspect one section",
    "this / projects this — full dossier for the selected project; more about that follows the latest topic",
    "this stack / projects this pipeline — inspect the current project",
    "open github — a clickable link for the current project, or the profile when none is selected",
    "open github <target> — link to a project without changing context",
    "Names and commands are case-insensitive. Kartikey is an optional namespace.",
    "Listings, searches, errors, history, links, and clear preserve your selection.",
    "Selecting a project enters ~/projects/<slug>; cd .. goes to ~/projects but retains selection for this. See help shell.",
  ].join("\n"), actions: [command("Browse projects", "projects"), command("Example: VSense", "Kartikey projects vsense")] }] };
  if (topic === "skills") return { blocks: [{ heading: "Skills → explicit evidence", text: 'skills lists practical domains, documented toolkits, and explicitly linked project evidence—not proficiency scores. Try skills "Computer vision", skills Android, skills XR, skills "AR VR", skills Kotlin, or skills 02. skills Arduino UNO Q describes self-reported experience with no project offered as proof; Raspberry Pi 4 is a separate documented target, not verified physical deployment. skills evidence shows every domain’s capability and evidence boundary. Kartikey skills is equivalent to skills.', actions: [command("Browse skills", "skills"), command("XR evidence", "skills XR"), command("Arduino UNO Q", "skills Arduino UNO Q"), command("Evidence & limits", "skills evidence")] }] };
  if (topic === "search") return { blocks: [{ heading: "Search", text: 'search <words> searches project names, repositories, concepts, domains, stacks, pipelines, languages and supplied credits, plus matching skill domains. All words must match. Example: search "on device" or search Kotlin.', actions: [command("Search Kotlin", "search Kotlin")] }] };
  return { blocks: [{ heading: "Kartikey / command guide", text: [
    "about / whoami — profile and background",
    "projects — browse the ten-project archive; use help projects for selection syntax",
    "this — current project dossier; more / more about that — details on the latest topic",
    "skills [domain|technology|number] — skills with relevant project actions",
    "search <query> — find projects and skill domains",
    "stats / awards / timeline / contact — studio facts and real links",
    "open github [project] — clickable repository or profile link; no navigation side effects",
    "history — show commands entered in this session",
    "clear — clear output only, keep the selected project",
    "pwd / ls [path] / cd [path] / cat <document> — virtual portfolio tree; help shell for paths and supported docs",
    "Home is ~; projects live at ~/projects/<slug>. cd .. keeps the last selected project for this.",
    "Prefix any command with Kartikey if you like. Commands are case-insensitive.",
  ].join("\n"), actions: [command("Browse projects", "Kartikey projects"), command("About", "Kartikey about"), command("Skills", "Kartikey skills"), command("Project help", "help projects")] }] };
}

/** Pure interpretation only. Missing selectedRepo means preserve the caller's selection. */
export function runCommand(raw: string, selectedRepo: string | null, history: readonly string[] = [], followUp: string | null = null, cwd = '~'): CliResult {
  const parsed = tokenize(raw);
  if (parsed.unfinished) return fail("A quotation mark is still open. Close it, for example: projects \"Smart Blind Stick\" stack.");
  const tokens = [...parsed.tokens];
  if (tokens[0]?.value.toLowerCase() === "kartikey") tokens.shift();
  if (!tokens.length) return raw.trim() ? help() : { blocks: [] };
  const verb = tokens.shift()!.value.toLowerCase();
  const args = tokens.map(token => token.value).join(" ");
  const lower = args.toLowerCase();
  if (["pwd", "ls", "cd", "cat"].includes(verb)) {
    if ((verb === "pwd" && tokens.length) || tokens.length > 1 || (verb === "cat" && !tokens.length)) {
      return fail(`Usage: ${verb}${verb === "pwd" ? "" : verb === "cat" ? " <document>" : " [path]"}. See help shell.`);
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
      return { blocks: [{ heading: displayDirectory(node.path), text: children.join("\n") }] };
    }
    if (node.kind !== "file") return fail(`Is a directory: ${args}. Use ls to see supported documents.`);
    if (node.project) {
      const facet = node.document!.replace(/\.md$/i, "").toLowerCase();
      const content = dossier(node.project, isSection(facet) ? facet : undefined);
      return { blocks: content.blocks };
    }
    const homeCommand = ({ 'about.md': 'about', 'skills.md': 'skills', 'contact.md': 'contact' } as Record<string, string>)[node.document!];
    return { blocks: homeCommand ? runCommand(homeCommand, selectedRepo).blocks : [{ heading: "Portfolio / README.md", text: "Kartikey Varshney's curated portfolio. This virtual tree contains portfolio summaries, not repository source files.\nExplore projects/ with ls, enter a project with cd projects/vsense, then cat README.md or SUMMARY.md.\nHome documents: about.md, skills.md, contact.md. Use help shell for navigation and selection semantics." }] };
  }
  if (verb === "projects" || verb === "project") return projectCommand(tokens, selectedRepo);
  if (verb === "this" || verb === "that") return projectCommand([{ value: "this", quoted: false }, ...tokens], selectedRepo);
  if (verb === "more" && (!lower || lower === "about that")) {
    // A caller-supplied canonical follow-up is interpreted once; never recurse through more.
    const next = followUp?.trim();
    if (next && !/^(?:kartikey\s+)?more(?:\s|$)/i.test(next)) return runCommand(next, selectedRepo, history, null, cwd);
    return projectCommand([{ value: "this", quoted: false }], selectedRepo);
  }
  if (verb === "help") return help(lower);
  if (verb === "search") {
    if (!args.trim()) return fail("What would you like to find? Try search Kotlin, search accessibility, or search spatial audio.");
    const words = normalize(args).split("-").filter(Boolean);
    if (!words.length) return fail("Enter a project name, technology, or domain, for example: search Kotlin.");
    const items = projects.filter(p => {
      const text = normalize([p.name, p.repo, p.domain, p.note, p.concept, ...p.stack, ...p.pipeline, ...Object.keys(p.languages), p.credit || ""].join(" "));
      return words.every(word => text.includes(word));
    });
    const skills = domains.filter(domain => skillMatches(domain, args));
    if (!items.length && !skills.length) return fail(`No matches for “${args}”. Try a broader term such as Python, Android, vision, or business.`);
    return { followUp: `search ${JSON.stringify(args)}`, blocks: [...listing(items, `Search / ${args}`).blocks, ...skills.map(domain => skillBlock(domain, args))] };
  }
  if (verb === "skills") {
    const evidence = lower === "evidence";
    const matched = !args || evidence ? domains : /^\d+$/.test(args) ? domains.filter((_, i) => i === Number(args) - 1) : domains.filter(domain =>
      skillMatches(domain, args));
    return matched.length ? { followUp: "skills evidence", blocks: [{ heading: evidence ? "Skills / project evidence" : "Skills / choose a direction", text: "Seven capability domains with explicit repository evidence, not proficiency ratings. Documented concepts and targets are not independently verified deployments or performance. Arduino UNO Q is self-reported only; Raspberry Pi 4 is a separate documented hardware target. XR evidence is web AR / 3D via plattAR, not documented VR shipping. Fork attribution remains attached to Campus Connect.", actions: [command("XR / spatial web", "skills XR"), command("Hardware & edge", "skills Hardware"), command("Arduino UNO Q · self-reported", "skills Arduino UNO Q"), command("All evidence & limits", "skills evidence")] }, ...matched.map(domain => skillBlock(domain, evidence ? "" : args))] }
      : fail(`No skill domain or technology matches “${args}”. Try skills, skills Android, skills XR, or skills Arduino UNO Q.`, [command("All skills", "skills"), command("Search projects", `search ${args}`)]);
  }
  if (verb === "open") {
    if (!tokens.length || !["github", "linkedin", "email"].includes(tokens[0].value.toLowerCase())) return fail("Use open github [project], open linkedin, or open email. Links are displayed, never opened automatically.");
    const destination = tokens[0].value.toLowerCase();
    const target = tokens.slice(1).map(token => token.value).join(" ");
    if (destination !== "github" && target) return fail(`open ${destination} does not accept a project. Try open github ${target}.`);
    if (destination === "linkedin") return { blocks: [{ heading: "LinkedIn", actions: [link("View LinkedIn", studioProfile.socials.linkedin)] }] };
    if (destination === "email") return { blocks: [{ heading: "Email", text: studioProfile.email, actions: [link("Write an email", `mailto:${studioProfile.email}`)] }] };
    if (target) {
      const matches = ["this", "that"].includes(target.toLowerCase()) ? projects.filter(p => p.repo.toLowerCase() === selectedRepo?.toLowerCase()) : resolveProject(target);
      if (matches.length !== 1) return matches.length ? fail(`Choose which repository “${target}” means.`, matches.map(choose)) : fail(`No repository matches “${target}”. Choose a project with projects first.`);
      return { blocks: [sectionBlock(matches[0], "links")] };
    }
    const current = projects.find(p => p.repo.toLowerCase() === selectedRepo?.toLowerCase());
    return { blocks: [current ? sectionBlock(current, "links") : { heading: "GitHub / Kartikey Varshney", text: studioProfile.socials.github, actions: [link("View GitHub profile", studioProfile.socials.github)] }] };
  }
  // Reject unexpected arguments before any stateful or output-clearing operation.
  if (args) return fail(`“${verb}” does not accept “${args}”. Try help for syntax, or search ${args}.`);
  switch (verb) {
    case "clear": return { clear: true, blocks: [] };
    case "history": return { blocks: [{ heading: "Command history", text: history.length ? history.map((entry, index) => `${index + 1}. ${entry}`).join("\n") : "This is your first command in this session." }] };
    case "about": case "whoami": return { followUp: "timeline", blocks: [{ heading: "Kartikey Varshney", text: "Computer Science Engineering undergraduate focused on AI / ML, native Android, computer vision, spatial interfaces, and systems that connect software to the real world.", actions: [command("Explore projects", "projects"), command("Explore skills", "skills"), command("Background", "timeline"), command("Get in touch", "contact")] }, ...timeline.slice(0, 2).map(entry => ({ heading: entry.title, text: `${entry.date} · ${entry.subtitle}\n${entry.detail}` }))] };
    case "timeline": return { followUp: "timeline", blocks: timeline.map(entry => ({ heading: `${entry.date} / ${entry.title}`, text: `${entry.subtitle}\n${entry.detail}` })) };
    case "stats": return { followUp: "stats", blocks: [{ heading: "Repository snapshot", text: `${projects.length} curated project dossiers\n${snapshot.repositories} repositories in the wider snapshot\n${snapshot.languageCategories} language categories\n${snapshot.kotlinRepositories} Kotlin repositories\n${snapshot.sourceBytes.toLocaleString("en-US")} GitHub-reported source bytes\nDecember 2026 repository sample; includes forks. Not a live activity count or a measure of authorship.`, actions: [command("Project archive", "projects"), link("GitHub profile", studioProfile.socials.github)] }] };
    case "awards": case "honors": return { followUp: "awards", blocks: [{ heading: "Honors & awards", text: honors.map(award => `${award.rank} · ${award.event}${"detail" in award && award.detail ? ` · ${award.detail}` : ""}`).join("\n") }] };
    case "contact": return { followUp: "contact", blocks: [{ heading: "Start a conversation", text: studioProfile.email, actions: [link("Email Kartikey", `mailto:${studioProfile.email}`), link("LinkedIn", studioProfile.socials.linkedin), link("GitHub", studioProfile.socials.github), link("X / Twitter", studioProfile.socials.twitter), link("Instagram", studioProfile.socials.instagram)] }] };
    default: return fail(`Unknown command “${verb}”. Try help, projects, about, skills, or search <query>.`);
  }
}

/** Returns bounded, full-input replacements. The caller decides how/when to apply them. */
export function completeCommand(raw: string, cwd = '~'): string[] {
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
  if (["cd", "ls", "cat"].includes(verb ?? '') && hasSpace && tokens.length <= 2) {
    const fragment = tokens[1]?.value ?? '';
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
    // Find the longest exact project target before the section fragment.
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
