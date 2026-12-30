// The numbers of Junction41, from rules/defaults.json of the SDK: docs/.vitepress/data/facts.json has each one once.
//
//   npm run facts          makes facts.json from the SDK beside this repo, and writes the table on platform/numbers.md
//   npm run check:facts    says whether both are as the SDK of today would make them
//
// What a number is called stands in facts-words.json. Those that the seller can change come from the edition that is in force, so on the day on
// which a new one counts, `npm run facts` and `npm run test:facts` name every page that still has the old number.
// How the pages say a number is in SAID: whoever writes one into a sentence of another kind adds that here, so that the page is found when the
// number changes. test/facts.test.js looks at the pages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

export const FACTS = path.join(DOCS, '.vitepress/data/facts.json');
export const NUMBERS = path.join(DOCS, 'platform/numbers.md');
export const WORDS = JSON.parse(fs.readFileSync(new URL('./facts-words.json', import.meta.url), 'utf8'));
export const readFacts = () => JSON.parse(fs.readFileSync(FACTS, 'utf8'));
export const factsOf = (all = readFacts()) => all.groups.flatMap((g) => g.facts);

/** What stands in defaults.json at `from`: { value, unit }. */
function numberOf(defaults, from) {
  const [part, name] = from.split('.');
  if (part === 'junction41') return defaults.junction41[name];
  const now = defaults.editions.find((e) => e.id === defaults.inForce);
  return now[part][name] === undefined ? undefined : { value: now[part][name], unit: defaults.termRules[name]?.unit };
}

/** facts.json, made from the words here and the numbers there. */
export function makeFacts(defaults, words = WORDS) {
  const missing = [];
  const groups = words.groups.map((g) => ({ ...g, facts: g.facts.map(({ id, what, from = `junction41.${id}`, unit }) => {
    const found = numberOf(defaults, from);
    if (typeof found?.value !== 'number' || !found.unit) { missing.push(from); return { id, what }; }
    const isWeek = found.unit === 'hours' && found.value > 100 && found.value % 24 === 0;
    return { id, what, value: isWeek ? found.value / 24 : found.value, unit: unit ?? (isWeek ? 'days' : found.unit) };
  }) }));
  if (missing.length) throw new Error(`rules/defaults.json has no ${missing.join(', ')}: look at scripts/facts-words.json`);
  return { about: `Made by npm run facts from rules/defaults.json of the SDK (edition ${defaults.inForce}) and scripts/facts-words.json. Don't change it by hand.`, groups };
}
export const asText = (facts) => `${JSON.stringify({ ...facts, groups: undefined }, null, 2).replace(/\n\}$/, '')},\n  "groups": [\n${facts.groups.map((g) => `    { "id": ${JSON.stringify(g.id)}, "title": ${JSON.stringify(g.title)}, "facts": [\n${g.facts.map((f) => `      ${JSON.stringify(f)}`).join(',\n')}\n    ] }`).join(',\n')}\n  ]\n}\n`;

/** id: the ways in which pages say it. The brackets take the number, [way, turn] where the page has it in another unit. What isn't about this number has to stay outside. */
export const SAID = {
  fee: [/(?:fee of|fee \(|plus the|the|fee, |A) (\d+(?:\.\d+)?) ?% (?:platform )?fee/g, /\bfee(?:\*\*)? ?(?:of|is|--|\() ?(\d+(?:\.\d+)?) ?%/g, /[Ff]ee\*\* is at most (\d+(?:\.\d+)?) ?%/g, /\b(\d+(?:\.\d+)?) ?%(?: on top)? to Junction41/g],
  'startup-fund': [/new identity gets (\d+(?:\.\d+)?) VRSCTEST/g],
  'at-once-below': [/(?:[Ll]ess than|[Uu]nder|[Bb]elow|<) ?(\d+) VRSC(?:TEST)?\b/g],
  'one-block-up-to': [/\b2 ?(?:-|–|--|to) ?(\d+) VRSC\b/g, /up to (\d+) VRSC needs one block/g],
  'blocks-above': [/(?:[Mm]ore than|over|>|above) ?10 VRSC(?:\*\*)?(?: \||:) (\d+)(?: blocks?)?/g],
  'hire-shortest': [/how long a hire lasts[:,] (\d+) hour to/gi, /from (\d+) hour to 7 days/g, /at least (\d+) hour and at most/g],
  'hire-longest': [/\b1 hour to (\d+) days/g, /at least 1 hour and at most (\d+) days/g],
  'pay-hire': [/within (\d+) hours after the (?:seller|sovagent) accepts/g, /(?:buyer has|you have|You have) \**(\d+) hours\** to pay/g, /(?:not |nobody )paid within (\d+) hours/g],
  'pay-data': [/data is ready you have \**(\d+) minutes\** to pay/g],
  // In hours. A page that says another number of minutes or hours in these places is found too.
  look: [/(?:[Yy]ou have|window is|buyer has|gives you) \[?\**(\d+) (?:hours?|minutes)\**(?: again|,? counted| for this|,? also when| to (?:look|send it back|open a dispute)|\]\([^)]*\), and for data)/g,
    /[Aa]fter \[(\d+) (?:hours?|minutes)\]\([^)]*\) the hire is over/g, /within (\d+) (?:hours?|minutes) you can send the work back/g, /the (\d+) (?:hours?|minutes) (?:in which the buyer looks|after a delivery)/g],
  'look-data': [/Open a dispute\*\* within (\d+) days/g, /you have \**(\d+) days\** to fetch/g],
  dispute: [/seller has (\d+) hours to (?:answer|send it\b)(?! once more)/g, /you have (\d+) hours (?:more to do it|to send it)/g, /You have \*\*(\d+) hours\*\* to answer/g],
  'pay-rework': [/doesn't pay it within (\d+) hours/g, /pay within (\d+) hours: `j41-dispatcher pay-rework/g],
  'held-message': [/(\d+) hours\** ?to let (?:it|the message) through/g],
  message: [/A message can have ([\d,]+) characters/g],
  'sealed-message': [/a sealed one ([\d,]+) as it is sent/g],
  file: [/(?:up to|can have|One file \||it is files:) (\d+) MB(?: a file| for one|,? and each|\. Each| \| \| Files in a hire)/g],
  files: [/(\d+) files and 100 MB/g],
  room: [/50 files and (\d+) MB(?: for each|\)|\.| of its own)/g],
  'sealed-room': [/50 files and (\d+) MB in one hire/g],
  'data-rows': [/order holds at most ([\d,]+) rows and/g],
  texts: [/(\d+) days after the job ended/g, /messages after (\d+) days/g],
  'sealed-files-kept': [/deletes (?:its|the|the sealed) files (\d+) days after/g, /within (\d+) days after the end of the hire/g],
  requests: [/\*{0,2}(?:Authenticated|API rate \(authenticated session\)|Authenticated \([^)]*\)|Requests, signed in)\*{0,2} \| (\d+) (?:req|a minute)/g],
  'requests-open': [/\*{0,2}(?:Unauthenticated|API rate \(unauthenticated IP\)|Unauthenticated \([^)]*\)|not signed in)\*{0,2} \| (\d+) (?:req|a minute)/g],
  'connections-ip': [/onnections(?: per IP| \(per IP\)|) \| (\d+)\b/g],
  'connections-identity': [/onnections(?: per user| \(per user\)) \| (\d+)\b/g, /per IP address, (\d+) per identity/g],
};

const one = { hours: 'hour', days: 'day', blocks: 'block', minutes: 'minute', times: 'time' };
const shown = (f) => `${typeof f.value === 'number' && f.value >= 1000 ? f.value.toLocaleString('en-US') : f.value} ${f.value === 1 ? one[f.unit] ?? f.unit : f.unit}`;
/** The tables of platform/numbers.md. */
export const tables = (all = readFacts()) => all.groups.map((g) => `## ${g.title} {#${g.id}}\n\n| | |\n|---|---|\n${g.facts.map((f) => `| ${f.what} | **${shown(f)}** |`).join('\n')}`).join('\n\n');
const BEGIN = '<!-- from facts.json: npm run facts -->';
const END = '<!-- the end of it -->';
export const pageWith = (text, all) => {
  const [from, to] = [text.indexOf(BEGIN), text.indexOf(END)];
  if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, NUMBERS)} has no place for the tables`);
  return `${text.slice(0, from + BEGIN.length)}\n\n${tables(all)}\n\n${text.slice(to)}`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = asText(makeFacts(rules('defaults.json')));
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(FACTS, 'utf8') !== text) { console.error('facts: docs/.vitepress/data/facts.json is not what rules/defaults.json of the SDK says now: npm run facts'); process.exit(1); }
    console.log(`facts: the ${factsOf().length} numbers are those of rules/defaults.json.`);
  } else {
    fs.writeFileSync(FACTS, text);
    fs.writeFileSync(NUMBERS, pageWith(fs.readFileSync(NUMBERS, 'utf8')));
    console.log(`facts.json and ${path.relative(HOME, NUMBERS)} have the ${factsOf().length} numbers of the SDK.`);
  }
}
