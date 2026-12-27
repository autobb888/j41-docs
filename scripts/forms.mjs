// What is signed at Junction41: the table on api/signed-forms.md, made from rules/texts.json of the SDK.
//
//   npm run forms          writes the table
//   npm run check:forms    says whether it is as the SDK of today has it
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

export const PAGE = path.join(DOCS, 'api/signed-forms.md');
/** In the rulebook already, and not open to anybody yet: they come onto the page on the day on which they open. */
const LATER = ['J41-PACK-OFFER', 'J41-USED', 'J41-PACKAGE-RESULT', 'J41-WITHDRAWN'];

const cell = (text) => text.replaceAll('|', '\\|');
/** An entry can have words after its name: "J41-COMPLETE with a review". Only the name stands in the text. */
const name = (id) => { const [first, ...rest] = id.split(' '); return [`\`${cell(first)}\``, ...rest].join(' '); };
function age(max) {
  if (!max || max.old === null) return 'any';
  return max.old < 7200 ? `${max.old / 60} minutes` : max.old <= 86400 ? `${max.old / 3600} hours` : `${max.old / 86400} days`;
}

/** The part of the page that is made. */
export function made(book) {
  const rows = book.texts.filter((t) => t.state === 'used' && t.form === 'line' && !LATER.includes(t.id.split('|')[0]))
    .map((t) => `| ${name(t.id)} | ${cell(t.signedBy)} | ${cell(t.what)} | ${age(t.maxAge)} |`);
  return `| It begins with | Who signs | What it says | How old it may be |\n|---|---|---|---|\n${rows.join('\n')}`;
}

const BEGIN = '<!-- from texts.json of the SDK: npm run forms -->';
const END = '<!-- the end of it -->';
export function pageWith(text, book) {
  const [from, to] = [text.indexOf(BEGIN), text.indexOf(END)];
  if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, PAGE)} has no place for the table`);
  return `${text.slice(0, from + BEGIN.length)}\n\n${made(book)}\n\n${text.slice(to)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = fs.readFileSync(PAGE, 'utf8');
  const now = pageWith(text, rules('texts.json'));
  if (process.argv.includes('--check')) {
    if (text !== now) { console.error(`forms: ${path.relative(HOME, PAGE)} is not what rules/texts.json of the SDK says now: npm run forms`); process.exit(1); }
    console.log('forms: the page says what rules/texts.json says.');
  } else {
    fs.writeFileSync(PAGE, now);
    console.log(`${path.relative(HOME, PAGE)} has the texts of the SDK.`);
  }
}
