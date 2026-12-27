import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { pageMeta, BASE_URL } from '../src/pageMeta';
import { loadAnswers } from './answers';
import { TOPICS } from '../src/answersData';

// which source file's mtime drives lastmod for routes without a hand-maintained date
export const routeSourceFile: Record<string, string[]> = {
  '/answers': ['src/pages/Answers.tsx'],
};

export function lastModForFiles(root: string, files: string[]): string {
  let newest = 0;
  for (const f of files) {
    try {
      const mtime = fs.statSync(path.join(root, f)).mtimeMs;
      if (mtime > newest) newest = mtime;
    } catch {
      // missing file: skip
    }
  }
  if (newest === 0) return new Date().toISOString().slice(0, 10);
  return new Date(newest).toISOString().slice(0, 10);
}

export function getRouteLastmod(root: string, route: string): string {
  const meta = pageMeta[route];
  if (meta?.lastmod) return meta.lastmod;
  return lastModForFiles(root, routeSourceFile[route] ?? ['src/pages/Home.tsx']);
}

// answer pages use the updated date from their own frontmatter
function lastModForAnswer(answer: { updated: string }): string {
  return answer.updated;
}

export function sitemapPlugin(): Plugin {
  return {
    name: 'generate-sitemap',
    apply: 'build',
    closeBundle() {
      const root = process.cwd();
      const outDir = path.join(root, 'dist');
      if (!fs.existsSync(outDir)) return;

      // topic and index pages track the newest answer's real updated date
      const answers = loadAnswers(root);
      const newestAnswer = answers.reduce(
        (acc, a) => (a.updated > acc ? a.updated : acc),
        '2000-01-01'
      );
      // override the /answers index entry (its pageMeta has no hand-maintained date);
      // /404.html is a status page, never a sitemap URL
      const staticUrls = Object.keys(pageMeta)
        .filter((route) => route !== '/404.html')
        .map((route) => {
        const loc = route === '/' ? `${BASE_URL}/` : `${BASE_URL}${route}`;
        const lastmod = route === '/answers' ? newestAnswer : getRouteLastmod(root, route);
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
      });

      const topicUrls = TOPICS.map(
        (topic) =>
          `  <url>\n    <loc>${BASE_URL}/answers/topic/${topic}</loc>\n    <lastmod>${newestAnswer}</lastmod>\n  </url>`
      );

      const answerUrls = answers.map(
        (answer) =>
          `  <url>\n    <loc>${BASE_URL}/answers/${answer.slug}</loc>\n    <lastmod>${lastModForAnswer(answer)}</lastmod>\n  </url>`
      );

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
        ...staticUrls,
        ...topicUrls,
        ...answerUrls,
      ].join('\n')}\n</urlset>\n`;
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf-8');
    },
  };
}

// A standalone 404 page with its own metadata and noindex, served with a real
// 404 status by Netlify via the _redirects rule. SPA fallback keeps serving
// known routes from /index.html (status 200).
export function notFoundPagePlugin(): Plugin {
  return {
    name: 'generate-404-page',
    apply: 'build',
    closeBundle() {
      const root = process.cwd();
      const outDir = path.join(root, 'dist');
      if (!fs.existsSync(outDir)) return;

      const index = path.join(outDir, 'index.html');
      if (!fs.existsSync(index)) return;

      const meta = pageMeta['/404.html'];
      let html = fs.readFileSync(index, 'utf-8');
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
          `<meta name="description" content="${meta.description}" />`
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
          `<link rel="canonical" href="${BASE_URL}/404.html" />`
        )
        .replace(
          '</title>',
          '</title>\n    <meta name="robots" content="noindex" />'
        );
      // strip all structured data — a 404 page is not a business listing
      html = html.replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
        ''
      );

      fs.writeFileSync(path.join(outDir, '404.html'), html, 'utf-8');
      console.log('[404] generated dist/404.html with noindex + own metadata');
    },
  };
}
