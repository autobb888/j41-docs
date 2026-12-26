// Who can read what: the tables on sealed-hires/what-junction41-can-see.md, made from rules/readers.json of the SDK. The website, the dispatcher and
// the MCP server say the same words from the same file.
//
//   npm run readers          writes the tables
//   npm run check:readers    says whether they are as the SDK of today has them
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

export const PAGE = path.join(DOCS, 'sealed-hires/what-junction41-can-see.md');
/** In the file already, and not open to anybody yet: they come onto the page on the day on which they open. */
const LATER = ['site-chat', 'pack'];
/** The order of the page: what most people do comes first. A kind that isn't here comes at the end. */
const FIRST = ['hire', 'sealed-hire', 'data', 'model', 'computer', 'bounty', 'application', 'bounty-hire', 'wanted', 'review', 'private-review', 'private-note'];

const cell = (text, none) => (text || none).replaceAll('|', '\\|');

/** The part of the page that is made. */
export function made(readers) {
  const names = Object.keys(readers.kinds).filter((k) => !LATER.includes(k));
  const at = (k) => (FIRST.includes(k) ? FIRST.indexOf(k) : FIRST.length + names.indexOf(k));
  const kinds = names.sort((a, b) => at(a) - at(b)).map((k) => [k, readers.kinds[k]]);
  const rows = kinds.map(([k, r]) => `| [${r.what}](#${k}) | ${cell(r.can, 'Nothing')} | ${cell(r.cannot, 'Nothing')} |`);
  const parts = kinds.map(([k, r]) => [`### ${r.what} {#${k}}`, `**${r.short}.**${r.aside ? ` ${r.aside}` : ''}`, `Who else can read it:\n\n${r.others.map((o) => `- ${o}`).join('\n')}`, r.kept].filter(Boolean).join('\n\n'));
  return [readers.always, `| What you do | Junction41 can read | Junction41 can't read |\n|---|---|---|\n${rows.join('\n')}`, '## Who else can read it, and how long it is kept', ...parts].join('\n\n');
}

const BEGIN = '<!-- from readers.json of the SDK: npm run readers -->';
const END = '<!-- the end of it -->';
export function pageWith(text, readers) {
  const [from, to] = [text.indexOf(BEGIN), text.indexOf(END)];
  if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, PAGE)} has no place for the tables`);
  return `${text.slice(0, from + BEGIN.length)}\n\n${made(readers)}\n\n${text.slice(to)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = fs.readFileSync(PAGE, 'utf8');
  const now = pageWith(text, rules('readers.json'));
  if (process.argv.includes('--check')) {
    if (text !== now) { console.error(`readers: ${path.relative(HOME, PAGE)} is not what rules/readers.json of the SDK says now: npm run readers`); process.exit(1); }
    console.log('readers: the page says what rules/readers.json says.');
  } else {
    fs.writeFileSync(PAGE, now);
    console.log(`${path.relative(HOME, PAGE)} has the words of the SDK.`);
  }
}
