// The addresses of the API about warnings, wanted data, brands, skills and hosting: the parts of docs/api that say how to call each, made from
// rules/api.json of the SDK. That file is made from the server's own routes. What isn't open yet (`off`) stands in drafts only.
//
//   npm run api          writes the parts
//   npm run check:api    says whether they are as the SDK of today has them
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { DOCS, DRAFTS } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

/** Which addresses stand on which page. */
export const PAGES = {
  warnings: { page: 'api/warnings.md', has: (r) => /\/me\/warnings|\/jobs\/:id\/settled$|^\/v1\/warnings/.test(r.path) },
  wanted: { page: 'api/wanted.md', has: (r) => r.area === 'wanted' },
  brands: { page: 'api/brands.md', has: (r) => r.area === 'brands' },
  skills: { page: 'api/skills.md', has: (r) => r.area === 'skills' },
  hosting: { page: 'api/hosting.md', has: (r) => r.area === 'guests' },
  packs: { page: 'api/packs.md', has: (r) => r.area === 'orders' }, // a draft
};
const isDraft = (part) => fs.existsSync(path.join(DRAFTS, PAGES[part].page));
export const fileOf = (part) => path.join(isDraft(part) ? DRAFTS : DOCS, PAGES[part].page);

/** Shapes that a page of ours explains already. */
const ELSEWHERE = {
  Listing: ['listing', '/api/public#services'], BrandCard: ['short form of a brand', '/api/brands#brand-card'], SellerWarning: ['warning', '/api/warnings#one-warning'],
  Edition: ['edition', '/api/public#datasets'], ContractTerms: ['set of contract terms', '/api/public#datasets'],
};
/** The fields of a dataset stand in one table, on /api/public. Where an answer has them all, one line says so. */
const DATASET = ['seller', 'sellerName', 'datasetId', 'title', 'description', 'kind', 'rows', 'bytes', 'fields', 'fileName', 'mediaType', 'pricing', 'wholePrice', 'edition', 'contractTerms', 'contractTermsHash', 'ifBad', 'serviceId', 'catalogState'];
/** These two are on the overview, and every address can answer with them. */
const COMMON = new Set(['UNAUTHORIZED', 'VALIDATION_ERROR']);

const cell = (text) => String(text ?? '').replaceAll('|', '\\|');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`.replace(/\| {2}\|/g, '| |')).join('\n');
const inWords = (list, last = ' or ') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')}${last}${list.at(-1)}`);
export const markOf = (r) => `${r.method} ${r.path}`.toLowerCase().replace('/v1/', '').replace(/[^a-z0-9]+/g, '-');

function howMuch({ type, min, max }) {
  if (type === 'text') return max ? `, at most ${max} characters` : '';
  if (type === 'list') return max ? `, at most ${max}` : '';
  return min !== undefined && max !== undefined ? `, ${min} to ${max}` : max !== undefined ? `, at most ${max}` : '';
}
/** What stands in a field: "text, or `null`". */
function kindOf(t) {
  if (t.type === 'list' && t.of.is === 'none') return 'an empty list';
  const is = 'is' in t ? `\`${JSON.stringify(t.is)}\`` : t.oneOf ? inWords(t.oneOf.map((v) => `\`${v}\``)) : t.shape ? `${/^[aeio]/.test(ELSEWHERE[t.shape][0]) ? 'an' : 'a'} [${ELSEWHERE[t.shape][0]}](${ELSEWHERE[t.shape][1]})`
    : t.type === 'list' ? `list${t.of.type === 'object' ? '' : ` of ${t.of.shape ? `[${ELSEWHERE[t.of.shape][0]}s](${ELSEWHERE[t.of.shape][1]})` : t.of.type === 'text' ? 'texts' : t.of.type}`}${howMuch(t)}` : `${t.type}${howMuch(t)}`;
  return `${is}${t.orNull ? ', or `null`' : ''}${t.default !== undefined ? `, ${JSON.stringify(t.default).replaceAll('"', '`')} if you leave it out` : t.optional ? '. You can leave it out' : ''}`;
}
/** The list is written for programs, without marks. What is somebody's name there is code here: an address, a key, a field before its colon, and what stands in < >. */
const marked = (text) => text?.replace(/<[^>]+>(?:\/<[^>]+>)*|\b(?:GET|POST|PUT|DELETE) \/[\w/:?=.-]+\w|(?<![\w/])\/\.well-known\/[\w.-]+\w|\b(?:brand|listing)\.\w+|\bJ41-[A-Z-]+[A-Z]|\b[a-z]+(?:_[a-z]+)+\b|(?<=^|[.] )(?!null\b)[a-z]\w*(?=:| (?:has|counts|is|says) )|(?<=Show )says(?= to )|(?<=write )value(?= into )|\bdp1:|\b[a-z]+(?:-[a-z]+)*\.v\d\b|\b(?:null|datasetId|jobId|orderCode|agentplatform@|\w+\.json)(?!\w)/g, '`$&`');
const noteOf = (t) => (t.note === 'a time' ? 'A time, in UTC' : marked(t.note));

/** A line for each field, with those inside it: `columns[].name`. A shape that no page explains is written out. */
function linesOf(fields, shapes, at = '') {
  let names = Object.keys(fields);
  const lines = [];
  if (DATASET.every((name) => names.includes(name))) {
    names = names.filter((name) => !DATASET.includes(name));
    lines.push([at ? `\`${at}*\`` : '`…`', 'the fields of a [dataset](/api/public#datasets)', '']);
  }
  for (const name of names) {
    let t = fields[name];
    const open = (x) => (x.shape && !ELSEWHERE[x.shape] ? { ...shapes[x.shape], ...x, shape: undefined } : x);
    t = open(t);
    if (t.type === 'list') t = { ...t, of: open(t.of) };
    lines.push([`\`${at}${name}\``, kindOf(t), noteOf(t)]);
    if (t.type === 'object') lines.push(...linesOf(t.fields, shapes, `${at}${name}.`));
    if (t.type === 'list' && t.of.type === 'object') lines.push(...linesOf(t.of.fields, shapes, `${at}${name}[].`));
  }
  return lines;
}
const FIELDS = ['Field', 'What it is', 'What it says'];

function answerOf(r, status, answer, book, seen, which = '') {
  const either = answer.either ?? answer.fields.data?.either?.map((data) => ({ fields: { ...answer.fields, data } }));
  if (either) return either.map((one, i) => (i ? 'Or: ' : '') + answerOf(r, status, one, book, seen, i ? ', the second form' : '')).join('\n\n');
  const { data, nextCursor } = answer.fields;
  if (!data) return `Answer \`${status}\`.`;
  const isList = data.type === 'list';
  const one = isList ? data.of : data;
  const more = nextCursor ? ' Beside `data` stands `nextCursor`: give it as `cursor` for the next page. It is `null` on the last one.' : '';
  const begin = `Answer \`${status}\``;
  if (one.shape && ELSEWHERE[one.shape]) return `${begin}: ${isList ? 'a list. Each is ' : ''}a [${ELSEWHERE[one.shape][0]}](${ELSEWHERE[one.shape][1]}).${more}`;
  const whole = one.shape ? book.shapes[one.shape] : one;
  const before = seen.find((s) => isDeepStrictEqual(s.whole, whole));
  if (before) return `${begin}: ${isList ? 'a list, each ' : ''}as in [${before.name}](#${before.mark}).${more}`;
  seen.push({ whole, name: `${r.method} ${r.path}${which}`, mark: markOf(r) });
  return `${begin}, ${isList ? 'a list under `data`. Each has:' : 'under `data`:'}\n\n${table(FIELDS, linesOf(whole.fields, book.shapes))}${more ? `\n\n${more.trim()}` : ''}`;
}

function often({ session, address, seconds }) {
  const time = { 60: 'a minute', 3600: 'an hour' }[seconds] ?? `in ${seconds} seconds`;
  return session === address ? `At most ${session} calls ${time}.` : `At most ${session} calls ${time} with a session, and ${address} without.`;
}

/** What a page says of its addresses, one behind the other. */
export function made(part, book) {
  const seen = [];
  return book.routes.filter((r) => PAGES[part].has(r) && (!r.off || isDraft(part))).map((r) => {
    const refusals = new Map();
    for (const [status, codes] of Object.entries(r.codes ?? {})) for (const c of codes) if (!COMMON.has(c)) refusals.set(c, [...(refusals.get(c) ?? []), status]);
    const answers = Object.entries(r.answers).reduce((all, [status, answer]) => {
      const same = all.find((x) => isDeepStrictEqual(x.answer, answer));
      if (same) same.statuses.push(status); else all.push({ statuses: [status], answer });
      return all;
    }, []);
    return [
      `### ${r.method} ${r.path} {#${markOf(r)}}`,
      marked(r.note),
      [...r.who.map((w, i) => (i ? `Or ${book.who[w][0].toLowerCase()}${book.who[w].slice(1)}` : book.who[w])), often(r.calls)].join(' '),
      r.query && `In the address, behind the \`?\`:\n\n${table(FIELDS, linesOf(r.query.fields, book.shapes))}`,
      r.body && `In the body:\n\n${table(FIELDS, linesOf(r.body.fields, book.shapes))}`,
      ...answers.map(({ statuses, answer }) => answerOf(r, statuses.join('` or `'), answer, book, seen)),
      refusals.size > 0 && table(['Refusal', 'HTTP', 'What it means'], [...refusals].map(([code, statuses]) => [`\`${code}\``, statuses.join(' or '), marked(book.codes[code])])),
    ].filter(Boolean).join('\n\n');
  }).join('\n\n');
}

const beginOf = (part) => `<!-- ${part} from api.json of the SDK: npm run api -->`;
const END = '<!-- the end of it -->';
export function pageWith(part, text, book) {
  const from = text.indexOf(beginOf(part));
  const to = text.indexOf(END, from);
  if (from < 0 || to < 0) throw new Error(`${PAGES[part].page} has no place for its addresses`);
  return `${text.slice(0, from)}${beginOf(part)}\n\n${made(part, book)}\n\n${text.slice(to)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const book = rules('api.json');
  const others = Object.keys(PAGES).filter((part) => {
    const text = fs.readFileSync(fileOf(part), 'utf8');
    const now = pageWith(part, text, book);
    if (text !== now && !process.argv.includes('--check')) fs.writeFileSync(fileOf(part), now);
    return text !== now;
  });
  if (process.argv.includes('--check') && others.length) {
    console.error(`api: ${others.map((part) => PAGES[part].page).join(', ')}: not what rules/api.json of the SDK says now: npm run api`);
    process.exit(1);
  }
  console.log(process.argv.includes('--check') ? 'api: the pages say what rules/api.json says.' : `written: ${others.map((part) => PAGES[part].page).join(', ') || 'nothing new'}`);
}
