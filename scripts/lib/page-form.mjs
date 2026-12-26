// The form of a page that shows how to do one thing (/start, /hire and /sell), and what is wrong with one that doesn't have it.
// How to write such a page stands in the README. What the marks mean stands in pages.mjs.
import { withoutBlocks } from './pages.mjs';

export const isHowTo = (p) => /^\/(start|hire|sell)\//.test(p.address) && p.address !== '/start/words';

const MOST_LINES = 150;
const MOST_STEPS = 12;
const MOST_NEEDS = 5;
const PARTS = ['What you need', 'How you know that it works', 'When it doesn\'t work', 'Next'];
/** Words that a newcomer doesn't know. Each is explained on /start/words, so here it is a link to there. */
const HARD = /\b(webhooks?|endpoints?|VerusIDs?|(?:content)?multimaps?|UTXOs?|VDXF|RPC|mempool|[iR]-address(?:es)?)\b/i;

const commandsIn = (b) => b.text.replace(/\\\n\s*/g, ' ').split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
const words = (text) => new Set([...text.matchAll(/<([a-z][a-z0-9-]*)>/g)].map((m) => m[1]));

/** What a block's first line says, against what it may say. */
function faultsOfMark(b) {
  const at = `line ${b.line}`;
  const all = [b.lang, b.mark, ...b.rest].join(' ');
  const [first, ...more] = b.rest;
  if (/[[\]{}]/.test(all)) return [`${at}: VitePress cuts [ ] and { } out of this line`];
  if (!b.mark) return [`${at}: a code block without a mark (run, see, ask, save or skip)`];
  if (!['run', 'see', 'ask', 'save', 'skip'].includes(b.mark)) return [`${at}: "${b.mark}" is no mark (run, see, ask, save or skip)`];
  if (['run', 'skip'].includes(b.mark) && b.lang !== 'bash') return [`${at}: "${b.mark}" stands behind "bash"`];
  if (['see', 'ask'].includes(b.mark) && b.lang !== 'text') return [`${at}: "${b.mark}" stands behind "text"`];
  if (b.mark === 'run' && !(all === 'bash run' || all === 'bash run stays')) return [`${at}: only "stays" can follow "run"`];
  if (b.mark === 'save' && (more.length || !/^[\w.-]+$/.test(first ?? ''))) return [`${at}: behind "save" stands the name of the file, and nothing else`];
  if (b.mark === 'skip' && (more.length || !/^[a-z0-9-]+$/.test(first ?? ''))) return [`${at}: behind "skip" stands why it is left out, such as needs-a-card`];
  if (['see', 'ask'].includes(b.mark) && first) return [`${at}: nothing can follow "${b.mark}"`];
  if (b.mark === 'ask') return b.text.split('\n').filter((l) => l.trim() && !/\S → \S/.test(l)).map((l) => `${at}: "${l}" isn't "question → answer"`);
  if (b.mark === 'run' && commandsIn(b).length !== 1) return [`${at}: ${commandsIn(b).length} commands in one block, and one is right`];
  return [];
}

function faultsOfPage(p) {
  const faults = [];
  const prose = withoutBlocks(p.text);
  const lines = prose.split('\n');
  const headings = lines.flatMap((l, i) => (/^#{1,2} /.test(l) ? [{ line: i + 1, level: l.indexOf(' '), text: l.replace(/^#+ /, '').replace(/\s*\{#[\w-]+\}$/, '') }] : []));
  const partFrom = (h) => {
    const next = headings.find((x) => x.line > h.line);
    return { from: h.line, to: next ? next.line : lines.length + 1, text: lines.slice(h.line, next ? next.line - 1 : undefined).join('\n') };
  };

  const [title, ...parts] = headings;
  if (!title || title.level !== 1 || title.text !== p.top.title) faults.push('the heading isn\'t the title at the top of the file');
  else if (!partFrom(title).text.trim()) faults.push('one sentence is missing below the heading: who this page is for');

  const names = parts.map((h) => h.text);
  const steps = parts.filter((h) => /^\d+\. /.test(h.text));
  for (const part of PARTS) if (!names.includes(part)) faults.push(`no part "## ${part}"`);
  const wanted = ['What you need', ...steps.map((h) => h.text), ...PARTS.slice(1)];
  if (PARTS.every((x) => names.includes(x)) && names.join('\n') !== wanted.join('\n')) faults.push(`the parts stand in this order, and there are no others: ${PARTS[0]}, the steps, ${PARTS.slice(1).join(', ')}`);

  const part = (name) => { const h = parts.find((x) => x.text === name); return h ? partFrom(h).text : null; };
  const needs = part('What you need');
  const things = needs?.split('\n').filter((l) => /^[-*] /.test(l)).length ?? 0;
  if (needs !== null && (things < 1 || things > MOST_NEEDS)) faults.push(`${things} things under "What you need", and there can be 1 to ${MOST_NEEDS}`);
  if (!steps.length || steps.length > MOST_STEPS) faults.push(`${steps.length} steps, and there can be 1 to ${MOST_STEPS}`);
  for (const [i, h] of steps.entries()) {
    if (!h.text.startsWith(`${i + 1}. `)) faults.push(`"## ${h.text}" is step ${i + 1}`);
    const { from, to, text } = partFrom(h);
    const does = p.blocks.filter((b) => b.line > from && b.line < to && ['run', 'save', 'skip'].includes(b.mark));
    if (does.length > 1) faults.push(`step ${i + 1} has ${does.length} commands, and one is right`);
    if (!/\byou see\b/i.test(text)) faults.push(`step ${i + 1} doesn't say what "You see"`);
  }
  const trouble = part('When it doesn\'t work');
  if (trouble !== null && !trouble.includes('| You see | Do this |')) faults.push('the table under "When it doesn\'t work" begins with | You see | Do this |');
  const next = part('Next');
  if (next !== null && (next.match(/\]\(/g) ?? []).length !== 1) faults.push('one link, and not more, stands under "Next"');

  const long = p.text.replace(/\n$/, '').split('\n').length;
  if (long > MOST_LINES) faults.push(`${long} lines, and ${MOST_LINES} are the most`);
  if (/!\[|<img\b/.test(prose)) faults.push('a picture: words can be checked, pictures get old');
  const top = p.topLines;
  for (const [i, l] of lines.entries()) {
    if (i < top) continue;
    const hard = HARD.exec(l.replace(/`[^`]*`/g, '').replace(/\[[^\]]*\]\(\/start\/words(#[\w-]+)?\)/g, '').replace(/\]\([^)]*\)/g, ']'));
    if (hard) faults.push(`line ${i + 1}: "${hard[0]}" stands here only as a link to /start/words`);
  }
  for (const b of p.blocks) faults.push(...faultsOfMark(b));

  if (!['machine', 'person'].includes(p.top.walk)) faults.push('at the top: walk: machine, or walk: person');
  if (p.top.needs !== undefined && !Array.isArray(p.top.needs)) faults.push('at the top: needs: [sell/install]');
  const w = p.top.walked;
  if (w !== undefined && !(/^\d{4}-\d\d-\d\d$/.test(w?.on ?? '') && !Number.isNaN(Date.parse(w.on)) && w.with && w.where)) faults.push('at the top: walked: { on: 2027-01-08, with: dispatcher 2.42.1, where: Ubuntu 24.04 }');
  return faults;
}

/** The faults of all how-to pages together: ["sell/install.md: …"]. */
export function faultsOf(pages) {
  const by = new Map(pages.map((p) => [p.address, p]));
  const faults = [];
  const needsOf = (p) => (Array.isArray(p.top.needs) ? p.top.needs : []);
  /** All pages that come before this one. Null: they need each other in a circle. */
  const before = (p, way = []) => {
    if (way.includes(p)) return null;
    const all = new Set();
    for (const n of needsOf(p)) {
      const other = by.get(`/${n}`);
      const earlier = other && before(other, [...way, p]);
      if (earlier === null) return null;
      if (other) for (const x of [other, ...earlier]) all.add(x);
    }
    return all;
  };
  for (const p of pages.filter(isHowTo)) {
    const found = faultsOfPage(p);
    const own = withoutBlocks(p.text);
    for (const n of needsOf(p)) {
      if (!by.has(`/${n}`)) found.push(`it needs ${n}, and that page isn't there`);
      if (!new RegExp(`\\]\\(/${n}(#[\\w-]+)?\\)`).test(own.split('\n## 1. ')[0])) found.push(`it needs ${n}, and under "What you need" there is no link to it`);
    }
    const earlier = before(p);
    if (earlier === null) found.push('it needs a page that needs this one: in a circle');
    // A word in < > is explained where it stands in a sentence, or where the program shows it for the first time.
    const known = new Set([...(earlier ?? [])].flatMap((x) => [...words(withoutBlocks(x.text)), ...x.blocks.filter((b) => b.mark === 'see').flatMap((b) => [...words(b.text)])]));
    const lines = own.split('\n');
    let read = 0;
    for (const b of p.blocks) {
      for (const w of words(lines.slice(read, b.line).join('\n'))) known.add(w);
      read = b.line;
      if (b.mark === 'see') for (const w of words(b.text)) known.add(w);
      if (b.mark === 'run' || b.mark === 'save') for (const w of words(b.text)) if (!known.has(w)) found.push(`line ${b.line}: <${w}> stands in it before anybody says what it is`);
    }
    faults.push(...found.map((f) => `${p.file}: ${f}`));
  }
  return faults;
}
