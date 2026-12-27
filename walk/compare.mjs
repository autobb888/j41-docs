// What a page says that you see, against what the terminal showed.
//
//   …        alone on a line: any lines. Inside a line: anything
//   <name>   the first time: whatever stands there is remembered. From then on it has to be the same

/** What a person sees: no colours, no moves of the cursor, one space where there are several. */
// eslint-disable-next-line no-control-regex
export const plain = (raw) => raw.replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g, '').replace(/\u001b\[[0-9;?]*[A-Za-z]/g, (m) => (/[HJ]$/.test(m) ? '\n' : m.endsWith('G') ? '\r' : ''))
  .replace(/\u001b[=>78]|[\u0007\b]/g, '').replace(/\r\n/g, '\n').replace(/\r+/g, '\n').replace(/[ \t\u00a0]+/g, ' ');

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAME = /<([a-z][a-z0-9-]*)>/g;

/** The text with each <name> that is known filled in. */
export const fill = (text, values) => text.replace(NAME, (all, name) => values[name] ?? all);

/** One line of a page as an expression, and the names that it asks for, in their order. */
function lineOf(line, values) {
  const names = [];
  const source = line.trim().replace(/[ \t]+/g, ' ').split(/(…|<[a-z][a-z0-9-]*>)/).map((part) => {
    if (part === '…') return '.*?';
    const name = /^<([a-z][a-z0-9-]*)>$/.exec(part)?.[1];
    if (!name) return literal(part);
    if (values[name] !== undefined) return literal(values[name]);
    if (names.includes(name)) return `\\${names.indexOf(name) + 1}`;
    names.push(name);
    return '(\\S+?)';
  }).join('');
  return { is: new RegExp(`^ ?${source} ?$`), names };
}

/**
 * Do these lines stand in the text, one behind the other? Empty ones don't count.
 * @returns {{ok: true, values: object, end: number} | {ok: false, missing: string}} `end`: how much of the text was read
 */
export function seen(expected, text, values = {}) {
  const lines = [];
  let at = 0;
  for (const l of text.split('\n')) { at += l.length + 1; if (l.trim()) lines.push({ text: l.trim(), end: Math.min(at, text.length) }); }
  const wanted = expected.split('\n').filter((l) => l.trim());
  let missing = wanted.find((l) => l.trim() !== '…');
  let furthest = -1;
  const from = (w, l, isLoose, found) => {
    if (w === wanted.length) return { ok: true, values: found, end: l ? lines[l - 1].end : 0 };
    if (wanted[w].trim() === '…') return from(w + 1, l, true, found);
    for (let i = l; i < lines.length; i += 1) {
      const { is, names } = lineOf(wanted[w], { ...values, ...found });
      const m = is.exec(lines[i].text);
      if (m) {
        const rest = from(w + 1, i + 1, false, { ...found, ...Object.fromEntries(names.map((n, k) => [n, m[k + 1]])) });
        if (rest) return rest;
      } else if (w > furthest) { furthest = w; missing = wanted[w]; }
      if (!isLoose) return null;
    }
    if (w > furthest) { furthest = w; missing = wanted[w]; }
    return null;
  };
  return from(0, 0, true, {}) ?? { ok: false, missing: missing.trim() };
}
