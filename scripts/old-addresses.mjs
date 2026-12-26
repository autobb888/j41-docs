// The list of every address that these docs ever had: test/old-addresses.json. Somebody may have saved one, so each has to lead somewhere for good.
//
//   npm run addresses     adds the pages, marks and links that aren't on the list yet. It never takes one away.
//
// A page that leaves stands under `moves` with the page that takes its place. On the day on which it leaves, its line goes into
// docs/public/serve.json, which our web server reads. test/old-addresses.test.js says so when it was forgotten.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HOME, allPages, marksOf } from './lib/pages.mjs';
import { repo, repoNames } from './lib/repos.mjs';

export const LIST = path.join(HOME, 'test/old-addresses.json');

/** The links to these docs in our other repos: { '/api/public': ['website'] }. */
export function linksOf(names = repoNames) {
  const links = {};
  for (const name of names) {
    if (!repo(name)) continue;
    let out = '';
    try {
      out = execFileSync('git', ['-C', repo(name), 'grep', '-ohE', 'docs\\.junction41\\.io/[A-Za-z0-9_/#.-]*[A-Za-z0-9]', '--', ':!docs/audit', ':!docs/superpowers', ':!AUDIT'], { encoding: 'utf8' });
    } catch (e) { if (e.status !== 1) throw e; } // 1: none found
    for (const l of new Set(out.split('\n').filter(Boolean))) (links[l.replace('docs.junction41.io', '').replace(/\.html(?=#|$)/, '')] ??= []).push(name);
  }
  return links;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  for (const p of allPages()) list.pages[p.address] = [...new Set([...(list.pages[p.address] ?? []), ...marksOf(p.text)])];
  for (const [link, who] of Object.entries(linksOf())) list.linked[link] = [...new Set([...(list.linked[link] ?? []), ...who])].sort();
  const lines = (o) => Object.entries(sorted(o)).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
  fs.writeFileSync(LIST, `{\n  "about": ${JSON.stringify(list.about)},\n  "pages": {\n${lines(list.pages)}\n  },\n  "linked": {\n${lines(list.linked)}\n  },\n  "moves": {\n${lines(list.moves)}\n  }\n}\n`);
  console.log(`${Object.keys(list.pages).length} pages, ${Object.values(list.pages).flat().length} marks, ${Object.keys(list.linked).length} links from our other repos, ${Object.keys(list.moves).length} moves.`);
}
