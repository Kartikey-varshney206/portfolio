import { readdirSync } from 'node:fs';
import path from 'node:path';

const imageExtension = /\.(?:jpe?g|png|webp|avif|gif)$/i;
const documentExtension = /\.(?:pdf|docx?)$/i;

function entries(directory) {
  try { return readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

function files(directory, prefix, extension) {
  return entries(directory).filter(entry => entry.isFile() && !entry.name.startsWith('.') && extension.test(entry.name))
    .map(entry => `${prefix}/${encodeURIComponent(entry.name)}`);
}

/** Original files are served/copied unchanged by Vite; only their URLs are indexed. */
export function collectPortfolioMedia(publicDirectory) {
  const achievements = {};
  const directory = path.join(publicDirectory, 'achievements');
  for (const entry of entries(directory)) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    achievements[entry.name] = files(path.join(directory, entry.name), `achievements/${encodeURIComponent(entry.name)}`, imageExtension);
  }
  return {
    achievements,
    documents: {
      resume: files(path.join(publicDirectory, 'documents', 'resume'), 'documents/resume', documentExtension),
      cv: files(path.join(publicDirectory, 'documents', 'cv'), 'documents/cv', documentExtension),
    },
  };
}

export function portfolioMediaPlugin(publicDirectory) {
  return {
    name: 'portfolio-drop-in-media',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url || '/', 'http://localhost').pathname;
        if (!pathname.endsWith('/portfolio-media.json')) return next();
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.setHeader('Cache-Control', 'no-store');
        response.end(JSON.stringify(collectPortfolioMedia(publicDirectory)));
      });
      const mediaRoots = [path.join(publicDirectory, 'achievements'), path.join(publicDirectory, 'documents')];
      server.watcher.add(mediaRoots);
      let timer;
      const reload = file => {
        if (!mediaRoots.some(root => file === root || file.startsWith(root + path.sep))) return;
        clearTimeout(timer);
        timer = setTimeout(() => server.ws.send({ type: 'full-reload' }), 160);
      };
      for (const event of ['add', 'unlink', 'change', 'addDir', 'unlinkDir']) server.watcher.on(event, reload);
      server.httpServer?.once('close', () => {
        clearTimeout(timer);
        for (const event of ['add', 'unlink', 'change', 'addDir', 'unlinkDir']) server.watcher.off(event, reload);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'portfolio-media.json', source: JSON.stringify(collectPortfolioMedia(publicDirectory), null, 2) });
    },
  };
}
