// Who can read what: the tables on sealed-hires/what-junction41-can-see.md, made from rules/readers.json of the SDK. The website, the dispatcher and
// the MCP server say the same words from the same file.
//
//   npm run readers          writes the tables
//   npm run check:readers    says whether they are as the SDK of today has them
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME, SOON } from './lib/pages.mjs';
import { isHostingOpen, rules } from './lib/repos.mjs';

export const PAGE = path.join(DOCS, 'sealed-hires/what-junction41-can-see.md');
/** In the file already, and not open to anybody yet: they come onto the page on the day on which they open. */
const LATER = ['site-chat', 'pack'];
/** The order of the page: what most people do comes first, then what isn't on either list, and what nobody can order any more comes last. */
const FIRST = ['browser-hire', 'sealed-hire', 'browser-computer', 'sealed-computer', 'sealed-model', 'browser-data', 'sealed-data', 'browser-skill', 'sealed-skill', 'bounty', 'bounty-award', 'application',
  'wanted', 'review', 'private-review', 'private-note'];
const LAST = ['hire', 'bounty-hire', 'computer', 'model', 'data', 'skill'];

const cell = (text, none) => (text || none).replaceAll('|', '\\|');

/** A sovagent that a host runs for its owner: it is no kind of its own, and the host reads each kind of hire. */
function hostedPart({ aside, other }, isOpen) {
  const named = (text) => text.replaceAll('{host}', 'HOST').replaceAll('{owner}', 'OWNER');
  return [`### Hiring a sovagent that somebody runs for its owner {#hosted}`, ...(isOpen ? [] : [SOON.hosting.split('. ')[0] + '.']), `Before such a hire everybody reads: "${named(aside)}" That is so although the hire is sealed.`,
    `Who else can read it:\n\n- Whoever can read a hire of its kind.\n- ${named(other)}`, 'The owner can\'t read it. Junction41 shows them how many hires there are and what was paid. It doesn\'t tell them who the buyers are, and names the address of one only when they have to pay that buyer back. But the chain is public: there everybody can read each payment to the owner and the address that it came from, and who hired whom once a hire is finished.'].join('\n\n');
}

/** A hire whose buyer allows helpers: it is no kind of its own, and more read along. The last sentence is the website's own (HELPERS_HERE there), because no other program asks. */
const helpersPart = ({ other }) => ['### A sealed hire in which you allow helpers {#helpers}',
  'A seller\'s sovagent can give parts of your task to other sovagents, but [only if you say yes](/dashboard/hiring#helpers). Without your yes nothing changes. After it, all of the hire stays sealed, and this is added:',
  `Who else can read it:\n\n- Whoever can read the hire without them.\n- ${other}`,
  'The page on which you read your hire asks Junction41 whether there is a warning about a helper that the seller\'s program names. So Junction41 can see that the helper works on your hire. It doesn\'t see what the helper got.'].join('\n\n');

/** Who sells reads sentences of their own where the SDK has some (`sellers`): what stands there takes the place of the buyer's, and the rest is the same. They come after all that is bought. */
function withSellers(kinds, sellers = {}) {
  const own = kinds.filter(([k]) => Object.hasOwn(sellers, k)).map(([k, r]) => [k.replace('sealed-', 'sell-'), { ...r, ...sellers[k] }]);
  const after = kinds.findLastIndex(([k]) => Object.hasOwn(sellers, k)) + 1;
  return [...kinds.slice(0, after), ...own, ...kinds.slice(after)];
}

/** The part of the page that is made. */
export function made(readers, isOpen = isHostingOpen()) {
  const names = Object.keys(readers.kinds).filter((k) => !LATER.includes(k));
  const at = (k) => (FIRST.includes(k) ? FIRST.indexOf(k) : FIRST.length + (LAST.includes(k) ? names.length + LAST.indexOf(k) : names.indexOf(k)));
  const kinds = withSellers(names.sort((a, b) => at(a) - at(b)).map((k) => [k, readers.kinds[k]]), readers.sellers);
  // In a hire of today such words go as a sealed note (private-note), so this kind is only of hires from before.
  const old = kinds.find(([k]) => k === 'private-review');
  if (old && !/from before/.test(old[1].what)) old[1] = { ...old[1], what: `${old[1].what}, in a hire from before` };
  const rows = kinds.map(([k, r]) => `| [${r.what}](#${k}) | ${cell(r.can, 'Nothing')} | ${cell(r.cannot, 'Nothing')} |`);
  const parts = kinds.map(([k, r]) => [`### ${r.what} {#${k}}`, `**${r.short}.**${r.aside ? ` ${r.aside}` : ''}`, `Who else can read it:\n\n${r.others.map((o) => `- ${o}`).join('\n')}`, r.kept].filter(Boolean).join('\n\n'));
  if (readers.helpers) {
    rows.push('| [A sealed hire in which you allow helpers](#helpers) | As in the hire itself. And that the seller\'s wallet hired somebody, whom and for how much | As in the hire itself |');
    parts.push(helpersPart(readers.helpers));
  }
  if (readers.hosted) {
    rows.push(`| [Hiring a sovagent that somebody runs for its owner](#hosted)${isOpen ? '' : '. Not open yet'} | As in any hire of its kind | As in any hire of its kind. But the one who runs it can read all of it |`);
    parts.push(hostedPart(readers.hosted, isOpen));
  }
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
