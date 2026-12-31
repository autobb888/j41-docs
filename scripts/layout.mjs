// The keys side by side: the chart on verus-vdxf/layout.md, one column for each kind of seller and one for buyers. What stands in it and in which words is
// in layout-words.json. The names are held against rules/schema.json of the SDK.
//
//   npm run layout          writes the chart
//   npm run check:layout    says whether it has every key that the SDK of today has
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME, allPages, marksOf } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

export const PAGE = path.join(DOCS, 'verus-vdxf/layout.md');
export const readWords = () => JSON.parse(fs.readFileSync(path.join(HOME, 'scripts/layout-words.json'), 'utf8'));

/** Whether a line is on the page as the switch stands. */
const isOn = (words) => (line) => !line.only || line.only === (words.planned ? 'planned' : 'today');
/** What each column has in a line: a name, or null. */
const cellsOf = (words, line) => [...(line.keys ?? words.sellers.map(() => line.key)), line.buyers ? line.key : null];

/** The names on the page: { keys, offer }. `offer`: what stands inside listing.offer. */
export function namesOn(words) {
  const on = isOn(words);
  const of = (groups) => groups.flatMap((g) => g.lines.filter(on).flatMap((l) => cellsOf(words, l))).filter(Boolean);
  const offer = [...of(words.groups.filter((g) => g.inOffer)), ...words.own.columns.flat().filter(on).map((o) => o.key).filter(Boolean)];
  return { keys: [...new Set([...of(words.groups.filter((g) => !g.inOffer)), 'listing.offer'])], offer: [...new Set(offer)] };
}

/** How many keys all kinds of seller have, and how many of those buyers have too. */
export function countOf(words) {
  const lines = words.groups.filter((g) => !g.inOffer).flatMap((g) => g.lines.filter(isOn(words)));
  return { shared: lines.filter((l) => l.key).length + 1, buyers: lines.filter((l) => l.buyers).length };
}

/** Where a name stands on verus-vdxf/schema.md: its own line, or the one of its group in the table of an offer. */
function linkOf(name, inOffer, marks) {
  const parts = name.toLowerCase().split('.');
  const ways = inOffer ? parts.map((_, i) => ['offer', ...parts.slice(0, parts.length - i)].join('-')) : [`key-${parts.join('-')}`];
  const mark = ways.find((w) => marks.includes(w));
  return mark ? `[\`${name}\`](/verus-vdxf/schema#${mark})` : `\`${name}\``;
}

/** The part of the page that is made. `marks`: those of verus-vdxf/schema.md. `soon`: what isn't open yet. */
export function made(words, marks, soon) {
  const on = isOn(words);
  const line = (cells) => `| ${cells.join(' | ')} |`.replace(/ {2,}(?=\|)/g, ' ');
  const head = [...words.sellers, words.buyers];
  const group = ({ title, about }) => line([`**${title}** ${about}`, ...head.map(() => '')]);
  const own = words.own.columns.map((column) => column.filter(on).map((o) => `**${o.key ? linkOf(o.key, true, marks) : o.none}** ${o.what}`).join(' '));
  const { shared, buyers } = countOf(words);
  const notes = words.notes.filter((n) => on(n) && (!n.soon || soon.includes(n.soon)));
  const inTheChart = new Set(namesOn(words).keys);
  return [
    `**The five kinds of seller share ${shared} keys, and buyers use ${buyers} of them.** Read down a column to see what one name can hold. The same key stands on the same line in every column. The last column is a buyer, such as \`yourname.agentplatform@\`.`,
    'A grey box: this kind has it. An empty box: it doesn\'t. Yellow, at the bottom: only this kind has it. No name holds all of it, because most keys are optional. A key leads to its line in [All Keys](/verus-vdxf/schema).',
    [line(['In plain words', ...head]), line(['---', ...head.map(() => '---')]),
      ...words.groups.flatMap((g) => [group(g), ...g.lines.filter(on).map((l) => line([l.what, ...cellsOf(words, l).map((k) => (k ? linkOf(k, g.inOffer, marks) : ''))]))]),
      group(words.own), line([words.own.what, ...own])].join('\n'),
    ...(notes.length ? [notes.map((n) => `- ${n.text}`).join('\n')] : []),
    ...words.parts.flatMap((p) => [`## ${p.title}`, p.lines.filter(on).map((l) => l.text).join(' ')]),
    `## ${words.older.title}`, `${words.older.lines.filter(on).map((l) => l.text).join(' ')} ${words.older.keys.filter((k) => !inTheChart.has(k)).map((k) => linkOf(k, false, marks)).join(', ')}.`,
  ].join('\n\n');
}

/** What the SDK has and nobody has given a place here, and what stands here and isn't in the SDK. */
export function faultsOf(words, book) {
  const { keys, offer } = namesOn(words);
  const other = namesOn({ ...words, planned: !words.planned });
  const there = { keys: book.keys.map((k) => k.name), offer: Object.keys(book.offer.fields).flatMap((f) => f.split(', ')) };
  /** `data.redo` in the list of the SDK is an object, and `data.redo.hours` is what the page names. */
  const has = (names, name) => names.some((n) => n === name || n.startsWith(`${name}.`));
  const faults = [];
  for (const [what, on, later, more] of [['keys', keys, other.keys, words.older.keys], ['offer', offer, other.offer, []]]) {
    const from = what === 'keys' ? 'the keys' : 'the fields of listing.offer';
    const away = Object.keys(words.notHere[what]);
    for (const name of there[what]) if (![on, later, more, away].some((names) => has(names, name))) faults.push(`${name} is new in ${from} of the SDK, and the page doesn't have it`);
    for (const name of [...on, ...more, ...away]) if (!there[what].some((n) => has([name], n))) faults.push(`${name} isn't in ${from} of the SDK`);
    for (const name of away) if (has(on, name)) faults.push(`${name} is on the page, and under notHere too`);
  }
  return faults;
}

const BEGIN = '<!-- from schema.json of the SDK: npm run layout -->';
const END = '<!-- the end of it -->';
export function pageWith(text, words = readWords()) {
  const [from, to] = [text.indexOf(BEGIN), text.indexOf(END)];
  if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, PAGE)} has no place for the chart`);
  const pages = allPages();
  const marks = marksOf(pages.find((p) => p.address === '/verus-vdxf/schema').text);
  return `${text.slice(0, from + BEGIN.length)}\n\n${made(words, marks, pages.map((p) => p.top.soon).filter(Boolean))}\n\n${text.slice(to)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = fs.readFileSync(PAGE, 'utf8');
  const now = pageWith(text);
  const faults = faultsOf(readWords(), rules('schema.json'));
  if (process.argv.includes('--check')) {
    if (text !== now) faults.push(`${path.relative(HOME, PAGE)} is not what scripts/layout-words.json says: npm run layout`);
    else if (!faults.length) console.log('layout: the page has every key of rules/schema.json.');
  } else {
    fs.writeFileSync(PAGE, now);
    console.log(`${path.relative(HOME, PAGE)} is written.`);
  }
  for (const f of faults) console.error(`layout: ${f}`);
  if (faults.length) process.exit(1);
}
