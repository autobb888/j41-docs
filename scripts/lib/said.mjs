// Does a program really say this? A text on a page is looked for in the source of the program.
//
// In the source stands `✅ Job ${id} created (status=${status})`, and on the page `✅ Job … created (status=requested)`. So a gap in the source
// takes what the page has there, and `…` on the page is what differs each time. In a gap stands one word (or a row of them: `order, 3`), a name or a
// number, or a text that the source has somewhere else.
import fs from 'node:fs';
import path from 'node:path';

const letters = (s) => s.replace(/[\s…]/g, '').length;
/** So much of a line has to stand in the source. The rest is what fills the gaps: names, numbers, amounts. In a gap itself there is less of that. */
const ENOUGH = 0.4;
const ENOUGH_IN_GAP = 0.8;

/** The files of these repos, without their tests, their installer, and what the server shows on other websites. */
export function sourceOf(dirs) {
  return dirs.flatMap((dir) => [...['src', 'embed'].filter((from) => fs.existsSync(path.join(dir, from))).flatMap((from) => fs.readdirSync(path.join(dir, from), { recursive: true })
    .filter((f) => /\.[cm]?[jt]sx?$/.test(f) && !/\.test\.|\.d\.ts$/.test(f)).map((f) => path.join(dir, from, f))), path.join(dir, 'scripts/install.sh')]
    .filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')));
}

/**
 * What stands in a file: its code without the comments, because a message that is gone often goes on in one, and every line of a text with a gap
 * in it, as the pieces around its gaps: `Job ${id} created` is ['Job ', ' created'].
 */
function read(source) {
  const all = [];
  const texts = [];
  const notes = [];
  const escaped = (c) => ({ n: '\n', t: '\t' }[c] ?? c);
  /** From behind the opening ` to behind the closing one. */
  const template = (from) => {
    const parts = [''];
    let i = from;
    while (i < source.length && source[i] !== '`') {
      if (source[i] === '\\') { parts[parts.length - 1] += escaped(source[i + 1]); i += 2; }
      else if (source[i] === '$' && source[i + 1] === '{') { i = code(i + 2, true); parts.push(''); }
      else { parts[parts.length - 1] += source[i]; i += 1; }
    }
    let line = [];
    for (const part of parts) {
      const [first, ...more] = part.split('\n');
      line.push(first);
      for (const next of more) { all.push(line); line = [next]; }
    }
    all.push(line);
    return i + 1;
  };
  /** Over the code itself. In a gap it ends behind the } of the gap. */
  const code = (from, inGap) => {
    let depth = 0;
    let last = '(';
    let i = from;
    while (i < source.length) {
      const c = source[i];
      if (inGap && c === '}' && depth === 0) return i + 1;
      if (c === '{') depth += 1;
      if (c === '}') depth -= 1;
      if (c === '`') { i = template(i + 1); last = c; continue; }
      if (c === '\'' || c === '"') {
        const from = i + 1;
        i += 1;
        while (i < source.length && source[i] !== c && source[i] !== '\n') i += source[i] === '\\' ? 2 : 1;
        texts.push(source.slice(from, i).replace(/\\(.)/g, '$1').trim());
        i += 1; last = c; continue;
      }
      if (c === '/' && (source[i + 1] === '/' ? last !== ':' : source[i + 1] === '*')) { // behind a ":" it is an address
        const from = i;
        const end = source.indexOf(source[i + 1] === '/' ? '\n' : '*/', i);
        i = end < 0 ? source.length : end + (source[i + 1] === '/' ? 0 : 2);
        notes.push([from, i]);
        continue;
      }
      if (c === '/' && '(,=:[!&|?{};+'.includes(last)) { // a regular expression: it may have ` ' " in it
        let set = false;
        i += 1;
        while (i < source.length && source[i] !== '\n' && (set || source[i] !== '/')) { if (source[i] === '[') set = true; if (source[i] === ']') set = false; i += source[i] === '\\' ? 2 : 1; }
        i += 1; last = '/'; continue;
      }
      if (!/\s/.test(c)) last = c;
      i += 1;
    }
    return i;
  };
  code(0, false);
  let bare = '';
  let at = 0;
  for (const [from, to] of notes) { bare += source.slice(at, from); at = to; }
  return { code: bare + source.slice(at), texts: [...texts, ...all.filter((parts) => parts.length === 1).map(([t]) => t.trim())], gapped: all.filter((parts) => parts.length > 1) };
}

/** A question to ask of the files of a program: does it say this? */
export function sayer(files) {
  // As a reader sees it: no \' and no text cut in two by a "+".
  const all = files.map(read);
  const text = all.map((f) => f.code).join('\n').replace(/(['"`])[ \t]*(?:\n[ \t]*)?\+[ \t]*(?:\n[ \t]*)?(['"`])/g, '').replace(/\\(['"`])/g, '$1').replace(/&rsquo;|&apos;/g, '\'');
  const texts = new Set(all.flatMap((f) => f.texts));
  // Two gaps with nothing but a space between them are one gap.
  const templates = all.flatMap((f) => f.gapped).filter((parts) => parts.some((x) => letters(x) > 3))
    .map((parts) => parts.filter((x, i) => i === 0 || i === parts.length - 1 || letters(x) > 0));
  const isName = (word) => /[\d@…<>/]/.test(word);
  const known = new Map();
  /** Whole texts of the source, one behind the other, with names and numbers between them: 'What buyers send' 'to your sovagents'. */
  const isTexts = (gap) => {
    const words = gap.split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    if (!known.has(gap)) {
      known.set(gap, false); // so that a text isn't looked for in itself
      known.set(gap, (isName(words[0]) && isTexts(words.slice(1).join(' '))) || (words.length > 2 && text.includes(gap))
        || words.some((_, i) => texts.has(words.slice(0, words.length - i).join(' ')) && isTexts(words.slice(words.length - i).join(' ')))
        || (words.length > 2 && templates.some((t) => fits(gap, t, ENOUGH_IN_GAP))));
    }
    return known.get(gap);
  };

  /** The piece of a template that begins with `begin`, the end of `parts[i]`: is it `s`, with the gaps filled? */
  const runs = (s, parts, i, begin, enough) => {
    let at = begin.length;
    let fixed = letters(begin);
    const gaps = [];
    for (let j = i + 1; j < parts.length && at < s.length; j += 1) {
      const found = parts[j] === '' ? s.length : s.indexOf(parts[j], at);
      let to = found;
      let end = found + parts[j].length;
      if (found < 0) { // the page stops in the middle: in the gap, or in the first words of what comes after it
        const piece = parts[j].split(/(?<=\s)/).map((_, n, all) => all.slice(0, n + 1).join('').trimEnd()).findLast((x) => x.trim() && s.length - x.length >= at && s.endsWith(x)) ?? '';
        to = s.length - piece.length;
        end = s.length;
      }
      gaps.push(s.slice(at, to));
      fixed += letters(s.slice(to, end));
      at = end;
    }
    if (at < s.length) return false;
    for (const gap of gaps.map((g) => g.trim())) {
      if (/^\S*(, \S+)*$/.test(gap)) continue;
      if (!isTexts(gap)) return false;
      fixed += letters(gap);
    }
    return fixed >= enough * letters(s);
  };
  const fits = (s, parts, enough = ENOUGH) => parts.some((x) => letters(x) > 3 && s.includes(x.trim())) && parts.some((part, i) => {
    if (runs(s, parts, i, '', enough)) return true; // it begins in the gap before the next piece
    for (let from = part.indexOf(s[0]); from >= 0; from = part.indexOf(s[0], from + 1)) { // or in this piece, where a word begins
      if ((from === 0 || !/\w/.test(part[from - 1])) && s.startsWith(part.slice(from)) && runs(s, parts, i, part.slice(from), enough)) return true;
    }
    return false;
  });

  /** Does the program say this line? The dot at its end may be the page's own. */
  const isSaid = (x) => [x, x.replace(/[.,:]$/, '')].some((y) => text.includes(y) || templates.some((t) => fits(y, t)));
  return (line) => isSaid(line.trim()) || line.split('…').map((x) => x.replace(/^[\s.,:]+|\s+$/g, '')).filter((x) => letters(x) > 0).every(isSaid);
}
