// Follows pages as a person would: does what their code blocks say, in their order, and compares what comes back. It stops at the first difference.
import { fill, seen } from './compare.mjs';
import { lacks } from './needs.mjs';
import { answer } from './terminal.mjs';

const TIME = { ask: 60_000, see: 120_000, end: 30_000 };

/** The pages that come first (`needs`), and then the ones that were asked for, each once. */
export function inOrder(wanted, pages) {
  const by = new Map(pages.map((p) => [p.address, p]));
  const order = [];
  const add = (address, way) => {
    const p = by.get(address);
    if (!p) throw new Error(`there is no page ${address}`);
    if (way.includes(address)) throw new Error(`${address} needs itself`);
    for (const n of p.top.needs ?? []) add(`/${n}`, [...way, address]);
    if (!order.includes(p)) order.push(p);
  };
  for (const w of wanted) add(`/${w.replace(/^\/|\.md$/g, '')}`, []);
  return order;
}

/** The blocks of a page as steps: each thing to do with the questions and the lines that belong to it. */
export function stepsOf(page) {
  const steps = [];
  for (const b of page.blocks) {
    if (['run', 'save', 'skip'].includes(b.mark)) steps.push({ does: b, then: [] });
    else if (['see', 'ask'].includes(b.mark)) {
      if (!steps.length) throw new Error(`${page.file}:${b.line}: "${b.mark}" before anything was done`);
      steps.at(-1).then.push(b);
    }
  }
  return steps;
}

const commandOf = (b) => b.text.replace(/\\\n\s*/g, ' ').split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('#')) ?? '';
const asksOf = (b) => b.text.split('\n').filter((l) => l.trim()).map((l) => { const at = l.indexOf(' → '); return [l.slice(0, at), l.slice(at + 3)].map((x) => x.replace(/\s+/g, ' ').trim()); });
const nameIn = (text) => /<([a-z][a-z0-9-]*)>/.exec(text)?.[1];

/**
 * @param {object[]} pages   in the order in which they are followed
 * @param {object} machine   { type(command) → Typed, save(name, text), has }
 * @param {object} o         { values: { name: text }, secrets: [text], time }
 * @returns {Promise<{ok: boolean, steps: object[], shown: string}>} each step { page, line, what, is: 'done' | 'left out' | 'differs', why }
 */
export async function follow(pages, machine, { values = {}, secrets = [], time = {} } = {}) {
  const known = { ...values };
  const t = { ...TIME, ...time };
  const steps = [];
  const shown = [];
  const open = [];
  const hidden = (text) => secrets.filter(Boolean).reduce((all, s) => all.replaceAll(s, '•••'), text);
  const tell = (page, b, is, what, why) => { steps.push({ page: page.address, line: b.line, is, what: hidden(what), why: why && hidden(why) }); return is !== 'differs'; };

  const one = async (page, { does, then }) => {
    if (does.mark === 'skip') return tell(page, does, 'left out', commandOf(does), does.rest[0]);
    if (does.mark === 'save') {
      const text = fill(does.text, known);
      if (nameIn(text) && !/\.(py|js|md)$/.test(does.rest[0])) return tell(page, does, 'differs', `save ${does.rest[0]}`, `nobody said what <${nameIn(text)}> is`);
      await machine.save(does.rest[0], `${text}\n`);
      return tell(page, does, 'done', `save ${does.rest[0]}`);
    }
    const command = fill(commandOf(does), known);
    const asks = then.filter((b) => b.mark === 'ask').flatMap((b) => b.text.split('\n'));
    const lacking = lacks(command, asks, machine.has);
    if (lacking) return tell(page, does, 'left out', command, `needs ${lacking}`);
    if (nameIn(command)) return tell(page, does, 'differs', command, `nobody said what <${nameIn(command)}> is`);

    const typed = await machine.type(command);
    const isOpen = does.rest[0] === 'stays';
    let read = 0;
    let why = null;
    for (const b of then) {
      if (b.mark === 'ask') {
        for (const [question, says] of asksOf(b)) {
          const filled = fill(says, known);
          why = nameIn(filled) ? `nobody said what <${nameIn(filled)}> is` : await answer(typed, fill(question, known), filled, read, t.ask);
          if (why) break;
          read = typed.text.indexOf(fill(question, known), read) + question.length;
        }
      } else {
        let last = null;
        const found = await typed.until((text) => { last = seen(b.text, text.slice(read), known); return last.ok ? last : null; }, t.see);
        if (found) { Object.assign(known, found.values); read += found.end; } else why = `it doesn't show: ${last.missing}`;
      }
      if (why) break;
    }
    if (isOpen) {
      open.push(typed);
      if (!why) await typed.until(() => null, 400);
      if (!why && typed.code !== null) why = `it ended by itself (${typed.code}), and the page says that it stays`;
    } else {
      if (!why && !await typed.until(() => (typed.code !== null ? true : null), t.end)) why = 'it didn\'t come to an end';
      if (!why && typed.code !== 0) why = `it ended with ${typed.code}`;
      typed.stop();
    }
    shown.push(`── ${page.address}, line ${does.line}\n$ ${command}\n${typed.text.trim()}\n`);
    return tell(page, does, why ? 'differs' : 'done', command, why);
  };

  let ok = true;
  try {
    for (const page of pages) for (const step of stepsOf(page)) if (ok) ok = await one(page, step);
  } finally { for (const o of open) o.stop(); }
  return { ok, steps, shown: hidden(shown.join('\n')) };
}

/** The report: each step on a line, and which pages were followed whole. */
export function report({ ok, steps }) {
  const lines = steps.map((s) => `${{ done: '✓', 'left out': '–', differs: '✗' }[s.is]} ${s.page}:${s.line}  ${s.what}${s.why ? `   (${s.is === 'left out' ? 'left out: ' : ''}${s.why})` : ''}`);
  const pages = [...new Set(steps.map((s) => s.page))];
  const count = (is) => steps.filter((s) => s.is === is).length;
  const whole = pages.filter((p) => steps.filter((s) => s.page === p).every((s) => s.is === 'done'));
  return [...lines, '', `${count('done')} steps followed, ${count('left out')} left out, ${count('differs')} different.`,
    ok ? `Followed whole: ${whole.join(', ') || 'none'}.` : 'It stopped at the first difference.',
    ...(ok && whole.length < pages.length ? [`Only in part: ${pages.filter((p) => !whole.includes(p)).join(', ')}. Don't write "walked" on these.`] : [])].join('\n');
}
