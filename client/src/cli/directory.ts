import { projects, type Project } from '../data/projects';

export const HOME_PATH = '/home/kartikey';
export const HOME_DOCS = ['README.md', 'about.md', 'skills.md', 'contact.md'] as const;
export const PROJECT_DOCS = ['README.md', 'SUMMARY.md', 'STACK.md', 'PIPELINE.md', 'LANGUAGES.md', 'LINKS.md', 'CREDITS.md', 'RATING.md'] as const;

/** Stable display-name slug shared by the virtual tree and project commands. */
export function projectSlug(project: Project): string {
  return project.name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export const projectDirectory = (project: Project): string => `~/projects/${projectSlug(project)}`;
export const displayDirectory = (absolute: string): string => absolute === HOME_PATH ? '~'
  : absolute.startsWith(`${HOME_PATH}/`) ? `~${absolute.slice(HOME_PATH.length)}` : absolute;

export type VirtualNode = { path: string; kind: 'directory' | 'file'; project?: Project; document?: string };
export type PathResolution = { node: VirtualNode; error?: never } | { error: string; node?: never };

function nodeAt(path: string): VirtualNode | undefined {
  if (['/', '/home', HOME_PATH, `${HOME_PATH}/projects`].includes(path)) return { path, kind: 'directory' };
  const relative = path.slice(HOME_PATH.length + 1);
  if (!path.startsWith(`${HOME_PATH}/`)) return undefined;
  if (HOME_DOCS.some(name => name === relative)) return { path, kind: 'file', document: relative };
  const [parent, slug, document, ...extra] = relative.split('/');
  const project = parent === 'projects' ? projects.find(item => projectSlug(item) === slug) : undefined;
  if (!project || extra.length) return undefined;
  if (!document) return { path, kind: 'directory', project };
  return PROJECT_DOCS.some(name => name === document) ? { path, kind: 'file', project, document } : undefined;
}

/** Resolve only catalog nodes; never reads files or accesses the host filesystem. */
export function resolveVirtualPath(input: string, cwd = '~'): PathResolution {
  const expand = (path: string) => path === '~' ? HOME_PATH : path.startsWith('~/') ? HOME_PATH + path.slice(1) : path;
  const expanded = expand(input);
  const base = expand(cwd);
  let current = expanded.startsWith('/') ? '/' : base;
  if (!nodeAt(current) || nodeAt(current)?.kind !== 'directory') return { error: `Invalid working directory: ${cwd}` };
  const parts = expanded.split('/').filter(Boolean);
  for (const part of parts) {
    if (nodeAt(current)?.kind !== 'directory') return { error: `Not a directory: ${displayDirectory(current)}` };
    if (part === '.') continue;
    if (part === '..') current = current.slice(0, current.lastIndexOf('/')) || '/';
    else {
      // Commands are case-insensitive; canonical paths retain the documented casing.
      const nameToFind = current === `${HOME_PATH}/projects` && part.toLowerCase() === "campusconnect" ? "campus-connect" : part.toLowerCase();
      const child = directoryChildren(current).find(name => name.toLowerCase() === nameToFind);
      if (!child) return { error: `No such virtual path: ${input}` };
      current = `${current === '/' ? '' : current}/${child}`;
    }
  }
  const node = nodeAt(current);
  if (!node) return { error: `No such virtual path: ${input}` };
  if (input.endsWith('/') && node.kind !== 'directory') return { error: `Not a directory: ${input}` };
  return { node };
}

export function directoryChildren(absolute: string): string[] {
  if (absolute === '/') return ['home'];
  if (absolute === '/home') return ['kartikey'];
  if (absolute === HOME_PATH) return ['projects', ...HOME_DOCS];
  if (absolute === `${HOME_PATH}/projects`) return projects.map(projectSlug);
  const node = nodeAt(absolute);
  return node?.kind === 'directory' && node.project ? [...PROJECT_DOCS] : [];
}

/** Path fragments are completed against exactly the same catalog as ls/cd/cat. */
export function completeVirtualPath(fragment: string, cwd: string, directoriesOnly: boolean): string[] {
  const slash = fragment.lastIndexOf('/');
  const prefix = slash >= 0 ? fragment.slice(0, slash + 1) : '';
  const leaf = fragment.slice(slash + 1).toLowerCase();
  const parent = resolveVirtualPath(prefix || '.', cwd);
  const candidates: string[] = [];
  if (parent.node?.kind === 'directory') {
    for (const name of directoryChildren(parent.node.path)) {
      const path = `${prefix}${name}`;
      const child = resolveVirtualPath(path, cwd).node;
      if (name.toLowerCase().startsWith(leaf) && child && (!directoriesOnly || child.kind === 'directory')) {
        candidates.push(path + (child.kind === 'directory' ? '/' : ''));
      }
    }
  }
  if (!prefix) {
    for (const special of ['~/', './', '../']) if (special.startsWith(fragment)) candidates.push(special);
  }
  return candidates;
}
