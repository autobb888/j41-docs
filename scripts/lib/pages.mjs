// How a program reads a page of these docs: its address, the lines at its top, its marks and its code blocks.
//
// A code block says on its first line, behind the language, what it is. Readers don't see that word: VitePress shows only the language.
//
//   bash run                     type this.  `run stays`: this window stays open, the next command goes into another one
//   text see                     this comes back.  `…` is what differs each time; `<job>` is remembered and filled in later
//   text ask                     the program asks, you answer.  Each line: question → answer
//   json save agent-config.json  save this as a file with this name
//   bash skip needs-a-card       the walk leaves this out, and says why
//
// At the top of a page:  needs: [sell/install, sell/protect]   soon: skills (it isn't open yet)   walk: machine | person   walked: { on: 2027-01-08, with: dispatcher 2.42.1, where: Ubuntu 24.04 }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HOME = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
export const DOCS = path.join(HOME, 'docs');
/** Pages about what isn't open yet and nobody is told of. They stand outside of docs/, so they are in no menu, no search and no built page. */
export const DRAFTS = path.join(HOME, 'drafts');

const value = (text) => {
  const t = text.replace(/\s#\s.*$/, '').trim();
  if (/^\[.*\]$/.test(t)) return t.slice(1, -1).split(',').map((x) => value(x)).filter((x) => x !== '');
  if (/^\{.*\}$/.test(t)) return Object.fromEntries(t.slice(1, -1).split(',').map((pair) => [pair.slice(0, pair.indexOf(':')).trim(), value(pair.slice(pair.indexOf(':') + 1))]));
  return t.replace(/^(['"])(.*)\1$/, '$2');
};

/** The lines between the two `---` at the top, as far as these docs use them: `name: text`, `[a, b]` and `{ a: b }` on one line. */
export function topOf(text) {
  const top = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!top) return { top: {}, topLines: 0 };
  const lines = top[1].split('\n').filter((l) => /^\w+:/.test(l));
  return { top: Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf(':')), value(l.slice(l.indexOf(':') + 1))])), topLines: top[0].split('\n').length - 1 };
}

/** Every code block: { line, lang, mark, rest, text }. `line` is the one with the three signs. */
export function blocksOf(text) {
  const blocks = [];
  let open = null;
  for (const [at, l] of text.split('\n').entries()) {
    const fence = /^\s*(`{3,}|~{3,})(.*)$/.exec(l);
    if (open && fence && fence[1].startsWith(open.fence) && !fence[2].trim()) { blocks.push({ ...open.block, text: open.lines.join('\n') }); open = null; }
    else if (open) open.lines.push(l);
    else if (fence) {
      const [lang = '', mark = '', ...rest] = fence[2].trim().split(/\s+/);
      open = { fence: fence[1], lines: [], block: { line: at + 1, lang, mark, rest } };
    }
  }
  return blocks;
}

/** The page without its code blocks. The lines keep their numbers. */
export function withoutBlocks(text) {
  const lines = text.split('\n');
  for (const b of blocksOf(text)) for (let i = b.line - 1; i <= b.line + b.text.split('\n').length; i += 1) lines[i] = '';
  return lines.join('\n');
}

/** The marks that a page sets itself: `## Sign in {#sign-in}`. */
export const marksOf = (text) => [...withoutBlocks(text).matchAll(/\{#([\w-]+)\}/g)].map((m) => m[1]);

export const addressOf = (file) => `/${file.split(path.sep).join('/').replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')}`;

export function readPage(file, text) {
  return { file: file.split(path.sep).join('/'), address: addressOf(file), text, ...topOf(text), blocks: blocksOf(text) };
}

export function allPages(dir = DOCS) {
  return fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.md') && !f.includes('node_modules') && !f.startsWith('.vitepress')).sort()
    .map((f) => readPage(f, fs.readFileSync(path.join(dir, f), 'utf8')));
}

/** The pages with the drafts beside them: what has to hold for both. A draft has the address that it will have. */
export const withDrafts = () => [...allPages(), ...allPages(DRAFTS)];

/** Who followed a how-to page, step by step: it stands below the first sentence and comes from `walked`. Null: a page to look things up. */
export function whoFollowed(top) {
  if (!top?.walk) return null;
  if (!top.walked) return 'Nobody has followed this page step by step yet.';
  const day = new Date(top.walked.on).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `Followed step by step on ${day} with ${top.walked.with} on ${top.walked.where}.`;
}

/** What isn't open yet, by its name at the top of a page (`soon: skills`), and what stands on that page then. The line goes when the word at the top goes. */
export const SOON = {
  skills: 'SovSkills isn\'t open yet: there is nothing to buy or to sell there. This page says how it will go.',
  brands: 'Brands aren\'t open yet: nobody can link accounts on Junction41 so far. This page says how it will go.',
  hosting: 'This isn\'t open yet: nobody runs a sovagent for somebody else on Junction41 so far. This page says how it will go.',
};
export function notOpenYet(top) {
  if (!top?.soon) return null;
  if (!SOON[top.soon]) throw new Error(`soon: ${top.soon} — nobody knows what that is. There is: ${Object.keys(SOON).join(', ')}`);
  return SOON[top.soon];
}
