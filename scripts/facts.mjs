// The numbers of Junction41: docs/.vitepress/data/facts.json has each one once.
//
//   npm run facts                 writes the table on platform/numbers.md from it
//   npm run check:facts           holds each number against the code of our other repos (they lie beside this one)
//   npm run check:facts:public    the same with the public repos only
//
// Where in the code a number stands is in WHERE. How the pages name it is in SAID: whoever writes the number into a sentence of another kind
// adds that here, so that the page is found when the number changes. test/facts.test.js looks at the pages.
// Once the SDK has rules/defaults.json, facts.json is made from that, and WHERE keeps only what isn't in there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME } from './lib/pages.mjs';
import { repo } from './lib/repos.mjs';

export const FACTS = path.join(DOCS, '.vitepress/data/facts.json');
export const NUMBERS = path.join(DOCS, 'platform/numbers.md');
export const readFacts = () => JSON.parse(fs.readFileSync(FACTS, 'utf8'));
export const factsOf = (all = readFacts()) => all.groups.flatMap((g) => g.facts);

const percent = (n) => n * 100;
const hours = (seconds) => seconds / 3600;
const perHour = (minutes) => minutes / 60;
const perDay = (minutes) => minutes / 60 / 24;
const mb = (bytes) => bytes / 1024 / 1024;

/** id: [repo, file, the line with the number, how the number of the code becomes ours]. */
export const WHERE = {
  fee: [['server', 'api/routes/pricing.ts', /const PLATFORM_FEE = (0\.\d+);/, percent], ['sdk', 'pricing/tables.ts', /PLATFORM_FEE = (0\.\d+);/, percent], ['dispatcher', 'platform-fee.js', /FEE_RATE = (0\.\d+);/, percent]],
  'startup-fund': [['server', 'onboard/startup-fund.ts', /STARTUP_FUND = (0\.\d+);/]],
  'at-once-below': [['server', 'utils/confirmation-tiers.ts', /if \(amount < (\d+)\) return 0;/]],
  'one-block-up-to': [['server', 'utils/confirmation-tiers.ts', /if \(amount <= (\d+)\) return 1;/]],
  'blocks-above': [['server', 'utils/confirmation-tiers.ts', /return 1;\n {2}return (\d+);/]],
  'blocks-data': [['server', 'utils/confirmation-tiers.ts', /const forData = \(confirmations: number\): number => Math\.max\((\d+), confirmations\);/]],
  'hire-shortest': [['server', 'utils/session-length.ts', /SESSION_MIN_MINUTES = (\d+);/, perHour]],
  'hire-longest': [['server', 'utils/session-length.ts', /SESSION_MAX_MINUTES = (\d+);/, perDay]],
  'take-order': [['server', 'db/dataset-sale-queries.ts', /ANSWER_HOURS = (\d+);/], ['dispatcher', 'sealed-hires/order-check.js', /ORDER_WINDOW_S = (\d+) \* 3600;/]],
  'pay-hire': [['server', 'config/index.ts', /PAYMENT_CONFIRM_TIMEOUT_HOURS, (\d+), 1\)/]],
  'pay-data': [['server', 'db/dataset-sale-queries.ts', /PAY_MINUTES = (\d+);/]],
  'pay-data-late': [['server', 'db/dataset-sale-queries.ts', /LAPSED_HOURS = (\d+);/]],
  look: [['server', 'jobs/rental-window.ts', /s\.period_min > 0\), (\d+)\)`/]],
  'look-long': [['server', 'worker/idle-activity.ts', /AUTO_DELIVERY_REVIEW_WINDOW_MIN = (\d+) \* 60;/]],
  'look-data': [['server', 'db/dataset-sale-queries.ts', /RELEASED_DAYS = (\d+);/]],
  'send-back': [['server', 'api/routes/jobs.ts', /MAX_DELIVERY_REJECTIONS = (\d+);/]],
  dispute: [['server', 'dispute/deadline.ts', /DEFAULT_HOURS = (\d+);/]],
  'pay-rework': [['server', 'payments/rework-invoice.ts', /REWORK_PAYMENT_HOURS = (\d+);/], ['dispatcher', 'buyer-rework.js', /REWORK_PAYMENT_HOURS = (\d+);/]],
  'held-message': [['server', 'chat/hold-queue.ts', /HOLD_SLA_HOURS = (\d+);/]],
  'order-text': [['server', 'api/routes/jobs.ts', /\n {2}description: z\.string\(\)\.min\(1\)\.max\((\d+)\),/]],
  message: [['server', 'chat/ws-server.ts', /if \(content\.length > (\d+)\)/]],
  file: [['server', 'files/storage.ts', /MAX_FILE_SIZE = (\d+) \* 1024 \* 1024;/]],
  files: [['server', 'api/routes/files.ts', /MAX_FILES_PER_SIDE = (\d+);/]],
  room: [['server', 'api/routes/files.ts', /MAX_STORAGE_PER_SIDE = (\d+) \* MB;/]],
  'sealed-file': [['sdk', 'sealed-hire/manifest.ts', /HIRE_FILE_MAX = (\d+) \* 1024 \* 1024;/]],
  'sealed-files': [['sdk', 'sealed-hire/manifest.ts', /HIRE_FILES_MAX = (\d+);/], ['server', 'files/hire-file-storage.ts', /HIRE_FILES_MAX = (\d+);/]],
  'sealed-room': [['server', 'files/hire-file-storage.ts', /HIRE_FILES_MAX_BYTES = (\d+\.?\d*) \* HIRE_FILE_MAX;/, (files) => files * 100]],
  'sealed-cheap': [['server', 'jobs/hire-file-room.ts', /PAID_FROM = ([\d.]+);/]],
  'sealed-room-cheap': [['server', 'jobs/hire-file-room.ts', /FREE_SHARE = sealed\((\d+) \* MB\);/]],
  'data-rows': [['sdk', 'sovdata/question.ts', /MAX_SALE_ROWS = (\d+);/]],
  'data-size': [['sdk', 'sovdata/question.ts', /MAX_SALE_BYTES = (\d+);/, mb]],
  texts: [['server', 'worker/text-retention.ts', /TEXTS_KEPT_DAYS = (\d+);/], ['dispatcher', 'sealed-hires/index.js', /KEPT_MS = (\d+) \* 24 \* 3600 \* 1000;/]],
  'sealed-files-kept': [['server', 'db/sealed-file-queries.ts', /KEPT_DAYS = (\d+);/]],
  'data-kept': [['server', 'db/dataset-sale-queries.ts', /RELEASED_DAYS = (\d+);/]],
  requests: [['server', 'api/server.ts', /key\.startsWith\('session:'\)\) return (\d+);/]],
  'requests-open': [['server', 'api/server.ts', /return (\d+); \/\/ unauthenticated IP/]],
  'connections-ip': [['server', 'chat/ws-server.ts', /MAX_CONNECTIONS_PER_IP = (\d+);/]],
  'connections-identity': [['server', 'chat/ws-server.ts', /MAX_CONNECTIONS_PER_USER = (\d+);/]],
};

/** id: the ways in which pages say it. The brackets take the number. What isn't about this number has to stay outside. */
export const SAID = {
  fee: [/(?:fee of|fee \(|plus the|the|fee, |A) (\d+(?:\.\d+)?) ?% (?:platform )?fee/g, /\bfee(?:\*\*)? ?(?:of|is|--|\() ?(\d+(?:\.\d+)?) ?%/g, /[Ff]ee\*\* is at most (\d+(?:\.\d+)?) ?%/g, /\b(\d+(?:\.\d+)?) ?%(?: on top)? to Junction41/g],
  'startup-fund': [/new identity gets (0\.\d+) VRSCTEST/g],
  'at-once-below': [/(?:[Ll]ess than|[Uu]nder|[Bb]elow|<) ?(\d+) VRSC(?:TEST)?\b/g],
  'one-block-up-to': [/\b2 ?(?:-|–|--|to) ?(\d+) VRSC\b/g, /up to (\d+) VRSC needs one block/g],
  'blocks-above': [/(?:[Mm]ore than|over|>|above) ?10 VRSC(?:\*\*)?(?: \||:) (\d+)(?: blocks?)?/g],
  'hire-shortest': [/how long a hire lasts[:,] (\d+) hour to/gi, /from (\d+) hour to 7 days/g, /at least (\d+) hour and at most/g],
  'hire-longest': [/\b1 hour to (\d+) days/g, /at least 1 hour and at most (\d+) days/g],
  'pay-hire': [/within (\d+) hours after the (?:seller|sovagent) accepts/g, /(?:buyer has|you have|You have) \**(\d+) hours\** to pay/g, /(?:not |nobody )paid within (\d+) hours/g],
  'pay-data': [/data is ready you have \**(\d+) minutes\** to pay/g],
  look: [/(?:[Yy]ou have|window is|buyer has|at the work, |gives you) \**(\d+) minutes\**(?: again|,? counted| for this| to (?:look|send|review)|\. Review)/g, /the (\d+) minutes (?:in which the buyer looks|after a delivery)/g],
  'look-long': [/[Ii]t is (\d+) hours when Junction41 had to end/g, /\((\d+) hours when (?:Junction41 ended the job|the clock closed)/g],
  'look-data': [/Open a dispute\*\* within (\d+) days/g, /you have \**(\d+) days\** to fetch/g],
  dispute: [/seller has (\d+) hours to (?:answer|send it\b)(?! once more)/g, /you have (\d+) hours (?:more to do it|to send it)/g, /You have \*\*(\d+) hours\*\* to answer/g],
  'pay-rework': [/doesn't pay it within (\d+) hours/g, /pay within (\d+) hours: `j41-dispatcher pay-rework/g],
  'held-message': [/(\d+) hours\** ?to let (?:it|the message) through/g],
  message: [/A message can have ([\d,]+) characters/g],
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

const shown = (f) => `${typeof f.value === 'number' && f.value >= 1000 ? f.value.toLocaleString('en-US') : f.value} ${f.unit}`;
/** The tables of platform/numbers.md. */
export const tables = (all = readFacts()) => all.groups.map((g) => `## ${g.title} {#${g.id}}\n\n| | |\n|---|---|\n${g.facts.map((f) => `| ${f.what} | **${shown(f)}** |`).join('\n')}`).join('\n\n');
const BEGIN = '<!-- from facts.json: npm run facts -->';
const END = '<!-- the end of it -->';
export const pageWith = (text, all) => {
  const [from, to] = [text.indexOf(BEGIN), text.indexOf(END)];
  if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, NUMBERS)} has no place for the tables`);
  return `${text.slice(0, from + BEGIN.length)}\n\n${tables(all)}\n\n${text.slice(to)}`;
};

/** What the code says otherwise: ["fee: 5 here, 6 in the sdk (pricing/tables.ts)"]. A repo that isn't there is one too. */
export function againstCode({ isPublicOnly = false } = {}) {
  const wrong = [];
  let looked = 0;
  const facts = new Map(factsOf().map((f) => [f.id, f]));
  for (const id of new Set([...facts.keys(), ...Object.keys(WHERE)])) if (!facts.has(id) || !WHERE[id]) wrong.push(`${id}: only in ${facts.has(id) ? 'facts.json' : 'WHERE of scripts/facts.mjs'}`);
  for (const [id, places] of Object.entries(WHERE)) {
    for (const [name, file, find, turn = (n) => n] of places) {
      if (isPublicOnly && name === 'server') continue;
      const dir = repo(name);
      if (!dir) { wrong.push(`no ${name} beside this repo`); continue; }
      const at = path.join(dir, 'src', file);
      const found = fs.existsSync(at) ? find.exec(fs.readFileSync(at, 'utf8')) : null;
      looked += 1;
      if (!found) wrong.push(`${id}: ${name} has no such line any more (${file}: ${find})`);
      else if (Math.abs(turn(Number(found[1])) - facts.get(id)?.value) > 1e-9) wrong.push(`${id}: ${facts.get(id)?.value} here, ${turn(Number(found[1]))} in ${name} (${file})`);
    }
  }
  return { wrong: [...new Set(wrong)], looked };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const { wrong, looked } = againstCode({ isPublicOnly: process.argv.includes('--public') });
    if (wrong.length) { console.error(`facts: ${wrong.length} don't fit the code:\n${wrong.map((w) => `  - ${w}`).join('\n')}`); process.exit(1); }
    console.log(`facts: ${looked} places in the code have the numbers of facts.json.`);
  } else {
    fs.writeFileSync(NUMBERS, pageWith(fs.readFileSync(NUMBERS, 'utf8')));
    console.log(`${path.relative(HOME, NUMBERS)} has the ${factsOf().length} numbers of facts.json.`);
  }
}
