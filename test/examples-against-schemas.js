// The requests in the docs, held against what the backend's routes take: every `curl` with a body or a query.
// Reads the route's zod schema (or the type of its body) as text: field names, which ones are needed, and fixed values.
// It can't check a route whose body is read some other way; how many it did check is tested, so that it can't fall silent.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const HOME = path.join(__dirname, '..');
const DOCS = path.join(HOME, 'docs');
const tag = /^wt-docs-(.+)$/.exec(path.basename(HOME))?.[1];
const BACKEND = [process.env.J41_BACKEND, tag && path.join(HOME, '..', `wt-j41-${tag}`), path.join(HOME, '../junction41')]
  .find((dir) => dir && fs.existsSync(path.join(dir, 'src/api/routes')));
const ROUTES = BACKEND && path.join(BACKEND, 'src/api/routes');
const sources = !BACKEND ? [] : fs.readdirSync(ROUTES).filter((f) => f.endsWith('.ts')).map((f) => fs.readFileSync(path.join(ROUTES, f), 'utf8'));
const shared = !BACKEND ? '' : fs.readFileSync(path.join(BACKEND, 'src/validation/api-schema.ts'), 'utf8');

/** The text from an opening bracket to the one that closes it. */
function closed(text, from) {
  let depth = 0;
  for (let i = from; i < text.length; i += 1) {
    if ('({['.includes(text[i])) depth += 1;
    else if (')}]'.includes(text[i]) && (depth -= 1) === 0) return text.slice(from, i + 1);
  }
  return '';
}

/** { name: { needed, values } } of `{ a: z.string(), b: z.enum(['x']).optional() }`, or of a type `{ a?: string }`. */
function fieldsOf(object) {
  const bare = object.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');
  const fields = {};
  let depth = 0, start = 1;
  for (let i = 0; i < bare.length; i += 1) {
    if ('({['.includes(bare[i])) depth += 1;
    if (')}]'.includes(bare[i])) depth -= 1;
    if (!(depth === 0 || (depth === 1 && ',;'.includes(bare[i])))) continue;
    const field = /^\s*(\w+)(\?)?\s*:\s*([\s\S]+)$/.exec(bare.slice(start, i));
    start = i + 1;
    if (!field) continue;
    const values = /^z\s*\.enum\(\[([^\]]*)\]/.exec(field[3])?.[1].match(/'[^']*'/g)?.map((v) => v.slice(1, -1));
    fields[field[1]] = { needed: /^(z|timestampSchema)\b/.test(field[3]) && !/\.(optional|default|nullish|unknown|any)\(/.test(field[3]), values };
  }
  return fields;
}

/** What a route takes in `body` or `query`, or null if it can't be read from the text. */
function taken(method, url, where) {
  const parts = url.split('/');
  for (const text of sources) {
    for (const route of text.matchAll(/fastify\.(get|post|put|patch|delete)(?:<[^(]*>)?\(\s*'([^']+)'/g)) {
      const own = route[2].split('/');
      if (route[1] !== method || own.length !== parts.length || !own.every((p, i) => p.startsWith(':') || p === parts[i])) continue;
      const next = text.slice(route.index + 10).search(/\n {2}fastify\.(get|post|put|patch|delete)/);
      const handler = text.slice(route.index, next < 0 ? undefined : route.index + 10 + next);
      const schema = new RegExp(`(\\w+)\\.(?:safeParse|parse)\\(\\s*request\\.${where}`).exec(handler)?.[1];
      for (const place of schema ? [handler, text, shared] : []) {
        const at = new RegExp(`const ${schema} = z\\s*\\.object\\((\\w*)`).exec(place);
        if (at) return fieldsOf(closed(place, place.indexOf('{', at[1] ? place.indexOf(`const ${at[1]} = {`) : at.index)));
      }
      const type = new RegExp(`request\\.${where} as \\{`).exec(handler);
      if (type) return fieldsOf(closed(handler, type.index + type[0].length - 1));
      const read = where === 'query' ? [...handler.matchAll(/\bquery\.(\w+)/g)] : [];
      return read.length ? Object.fromEntries(read.map(([, name]) => [name, { needed: false }])) : null;
    }
  }
  return null;
}

const requests = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('.md')).flatMap((page) => {
  const text = fs.readFileSync(path.join(DOCS, page), 'utf8').replace(/\\\n\s*(?=\?)/g, '').replace(/\\\n/g, ' ');
  return [...text.matchAll(/^\s*curl (?:[^\n']|'[^']*')*/gm)].flatMap(([command]) => {
    const url = /https:\/\/api\.junction41\.io(\/[^\s"'?]*)(?:\?([^\s"']*))?/.exec(command);
    if (!url) return [];
    const body = /(?:-d|--data)\s+'(\{[\s\S]*\})'/.exec(command)?.[1];
    const method = (/-X\s+(\w+)/.exec(command)?.[1] ?? (body ? 'POST' : 'GET')).toLowerCase();
    const typed = !body || /content-type: application\/json/i.test(command);
    const encoded = [...command.matchAll(/--data-urlencode "(\w+=[^"]*)"/g)].map(([, pair]) => pair).join('&');
    return [{ page, method, url: url[1], query: url[2] || encoded, body, typed }];
  });
});

test('the requests in the docs are ones that the backend takes', { skip: !BACKEND && 'no backend beside this repo (set J41_BACKEND)' }, () => {
  const wrong = [];
  let checked = 0;
  for (const { page, method, url, query, body, typed } of requests) {
    if (!typed) wrong.push(`${page}: ${method.toUpperCase()} ${url}: without "Content-Type: application/json" the server doesn't read the body`);
    for (const [where, sent] of [['body', body], ['query', query]]) {
      if (!sent) continue;
      let example;
      try { example = where === 'body' ? JSON.parse(sent) : Object.fromEntries(new URLSearchParams(sent)); } catch { continue; } // shortened with "…"
      const fields = taken(method, url, where);
      if (!fields) continue;
      checked += 1;
      const say = (what) => wrong.push(`${page}: ${method.toUpperCase()} ${url}: ${what}`);
      for (const [name, value] of Object.entries(example)) {
        if (!fields[name]) say(`${name} isn't taken`);
        else if (fields[name].values && !fields[name].values.includes(String(value))) say(`${name} can't be ${value}`);
      }
      for (const [name, { needed }] of Object.entries(fields)) if (needed && !(name in example)) say(`${name} is missing`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 40, `only ${checked} requests could be checked`);
});
