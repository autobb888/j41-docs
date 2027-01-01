// The words of the local door: the tables on dispatcher/local-door.md, made from rules/door.json of the SDK.
//
//   npm run door          writes the tables
//   npm run check:door    says whether they are as the SDK of today has them
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS, HOME } from './lib/pages.mjs';
import { rules } from './lib/repos.mjs';

export const PAGE = path.join(DOCS, 'dispatcher/local-door.md');

const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map((cell) => String(cell).replaceAll('|', '\\|')).join(' | ')} |`.replace(/\| {2}\|/g, '| |')).join('\n');
const TABLES = {
  states: ({ states }) => table(['State', 'What it means', 'Over'], Object.entries(states).flatMap(([name, s]) => [
    [`\`${name}\``, s.what, s.isOver ? 'yes' : ''], ...(s.whatRented ? [[`\`${name}\`, of a computer or a model`, s.whatRented, s.isOver ? 'yes' : '']] : [])])),
  reasons: ({ reasons }) => table(['Reason', 'What it means'], Object.entries(reasons).map(([name, what]) => [`\`${name}\``, what])),
  causes: ({ causes }) => table(['`cause`', 'What it means'], Object.entries(causes).map(([name, what]) => [`\`${name}\``, what])),
  codes: ({ callCodes }) => table(['Code', 'HTTP', 'What it means'], Object.entries(callCodes).map(([name, c]) => [`\`${name}\``, c.status, c.what])),
  reviews: ({ reviews }) => table(['Review', 'What it means'], Object.entries(reviews).map(([name, r]) => [`\`${name}\``, r.what])),
  events: ({ events }) => table(['Event', 'When it comes'], Object.entries(events).map(([name, what]) => [`\`${name}\``, what])),
  numbers: ({ numbers }) => table(['How much', 'What of'], Object.values(numbers).map((n) => [`${n.value} ${n.unit}`, n.what])),
};
export const PARTS = Object.keys(TABLES);
export const made = (part, book) => TABLES[part](book);

const END = '<!-- the end of it -->';
export function pageWith(text, book) {
  return PARTS.reduce((page, part) => {
    const begin = `<!-- ${part} from door.json of the SDK: npm run door -->`;
    const from = page.indexOf(begin);
    const to = page.indexOf(END, from);
    if (from < 0 || to < 0) throw new Error(`${path.relative(HOME, PAGE)} has no place for the ${part}`);
    return `${page.slice(0, from + begin.length)}\n\n${made(part, book)}\n\n${page.slice(to)}`;
  }, text);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = fs.readFileSync(PAGE, 'utf8');
  const now = pageWith(text, rules('door.json'));
  if (process.argv.includes('--check')) {
    if (text !== now) { console.error(`door: ${path.relative(HOME, PAGE)} is not what rules/door.json of the SDK says now: npm run door`); process.exit(1); }
    console.log('door: the page says what rules/door.json says.');
  } else {
    fs.writeFileSync(PAGE, now);
    console.log(`${path.relative(HOME, PAGE)} has the words of the SDK.`);
  }
}
