// The requests in the docs, held against rules/api.json of the SDK, which says for every address that programs use what it takes: every `curl` with a
// body or a query. Which fields there are, which ones are needed, their kind, their length and their fixed values. An address that isn't in there (one of
// the website alone) can't be checked; how many were is tested, so that it can't fall silent.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const DOCS = path.join(__dirname, '../docs');
const repos = import('../scripts/lib/repos.mjs');

/** What is wrong with a value, by the shape that it should have. */
function faults(shape, value, name = '') {
  if (shape.either) return shape.either.map((s) => faults(s, value, name)).sort((a, b) => a.length - b.length)[0];
  if (value === null && shape.orNull) return [];
  if (shape.oneOf && !shape.oneOf.map(String).includes(String(value))) return [`${name} can't be ${value}`];
  if (shape.is !== undefined && String(value) !== String(shape.is)) return [`${name} can't be ${value}`];
  if (shape.type === 'object') {
    if (typeof value !== 'object' || Array.isArray(value) || value === null) return [`${name || 'it'} isn't an object`];
    const fields = shape.fields ?? {};
    return [
      ...Object.entries(value).flatMap(([k, v]) => (fields[k] ? faults(fields[k], v, k) : [`${k} isn't taken`])),
      ...Object.entries(fields).filter(([k, f]) => !f.optional && f.type !== 'anything' && !(k in value)).map(([k]) => `${k} is missing`),
    ];
  }
  if (shape.type === 'list') return Array.isArray(value) ? value.flatMap((v) => (shape.of ? faults(shape.of, v, name) : [])) : [`${name} isn't a list`];
  if (shape.type === 'text') {
    if (typeof value !== 'string') return [`${name} isn't a text`];
    const isFilledIn = !/[<…]|\.\.\./.test(value); // else a place that the reader fills in
    return isFilledIn && (value.length < (shape.min ?? 0) || value.length > (shape.max ?? Infinity)) ? [`${name} is too short or too long`] : [];
  }
  if (shape.type === 'number') return typeof value === 'number' || (shape.asText && !Number.isNaN(Number(value))) ? [] : [`${name} isn't a number`];
  if (shape.type === 'yes or no') return typeof value === 'boolean' ? [] : [`${name} isn't true or false`];
  return [];
}

/** The query of an address as its fields. A list stands there with commas between its values. */
const queryOf = (shape, sent) => Object.fromEntries([...new URLSearchParams(sent)].map(([k, v]) => [k, shape?.fields?.[k]?.type === 'list' ? v.split(',') : v]));

const routeOf = (routes, method, url) => {
  const parts = url.split('/');
  return routes.filter((r) => r.method === method.toUpperCase() && r.path.split('/').length === parts.length && r.path.split('/').every((p, i) => p.startsWith(':') || p === parts[i]))
    .sort((a, b) => a.path.split(':').length - b.path.split(':').length)[0];
};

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

test('the requests in the docs are ones that Junction41 takes', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo (set J41_SDK)');
  const { routes } = rules('api.json');
  const wrong = [];
  let checked = 0;
  for (const { page, method, url, query, body, typed } of requests) {
    const say = (what) => wrong.push(`${page}: ${method.toUpperCase()} ${url}: ${what}`);
    if (!typed) say('without "Content-Type: application/json" the server doesn\'t read the body');
    const route = routeOf(routes, method, url);
    for (const [where, sent] of [['body', body], ['query', query]]) {
      if (!sent || !route) continue;
      let example;
      try { example = where === 'body' ? JSON.parse(sent) : queryOf(route.query, sent); } catch { continue; } // shortened with "…"
      checked += 1;
      if (!route[where]) say(`it takes no ${where}`);
      else faults(route[where], example).forEach(say);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 40, `only ${checked} requests could be checked`);
});

test('a request that Junction41 wouldn\'t take is found', () => {
  const shape = { type: 'object', fields: { name: { type: 'text', min: 1, max: 3 }, kind: { type: 'text', oneOf: ['a', 'b'], optional: true }, n: { type: 'number', asText: true, optional: true } } };
  assert.deepEqual(faults(shape, { name: 'abc', kind: 'a', n: '4' }), []);
  assert.deepEqual(faults(shape, { name: 'abcd', kind: 'c', n: 'x', more: 1 }), ['name is too short or too long', 'kind can\'t be c', 'n isn\'t a number', 'more isn\'t taken']);
  assert.deepEqual(faults({ either: [shape, { type: 'object', fields: { v: { type: 'number', is: 2 } } }] }, { v: 2 }), []);
  assert.deepEqual(faults(shape, {}), ['name is missing']);
  const list = { type: 'object', fields: { of: { type: 'list', of: { type: 'text', max: 3 } }, one: { type: 'text', optional: true } } };
  assert.deepEqual(queryOf(list, 'of=a,b&one=c,d'), { of: ['a', 'b'], one: 'c,d' });
  assert.deepEqual(faults(list, queryOf(list, 'of=a,bcde')), ['of is too short or too long']);
});
