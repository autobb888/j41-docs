// The addresses about warnings, wanted data, brands, skills and hosting are listed in one place: rules/api.json of the SDK. The parts of the pages in
// docs/api that say how to call them are made from it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const parts = import('../scripts/api-parts.mjs');
const repos = import('../scripts/lib/repos.mjs');

const T = (type, more) => ({ type, ...more });
const O = (fields, more) => ({ type: 'object', fields, ...more });
const CARD = O({ id: T('text'), columns: T('list', { of: O({ name: T('text'), type: T('text', { oneOf: ['number', 'yes|no'] }) }), min: 1, max: 20 }), you: O({ ask: T('yes or no') }, { orNull: true }) });
const BOOK = {
  who: { anyone: 'Nobody has to be signed in.', session: 'Somebody who is signed in, with the session that signing in gave.' },
  codes: { CARD_NOT_FOUND: 'There is no such card.', VALIDATION_ERROR: 'Something is wrong.', UNAUTHORIZED: 'Sign in.' },
  shapes: { card: CARD, Listing: O({ price: T('number') }) },
  routes: [
    { method: 'GET', path: '/v1/wanted', area: 'wanted', who: ['anyone'], calls: { session: 60, address: 60, seconds: 60 }, note: 'The cards. With jobId and guests.v1, signed as dp1: and no more.', query: O({ limit: T('number', { min: 1, max: 50, optional: true, default: 20 }) }),
      answers: { 200: O({ data: T('list', { of: { shape: 'card' } }), nextCursor: T('text', { orNull: true }) }) } },
    { method: 'POST', path: '/v1/wanted', area: 'wanted', who: ['session'], calls: { session: 10, address: 10, seconds: 3600 }, body: O({ topic: T('text', { min: 1, max: 80, note: 'What it is about' }), freshDays: T('number', { orNull: true, optional: true }) }),
      answers: { 201: O({ data: { shape: 'card' } }) }, codes: { 400: ['VALIDATION_ERROR'], 401: ['UNAUTHORIZED'], 404: ['CARD_NOT_FOUND'] } },
    { method: 'GET', path: '/v1/wanted/all', area: 'wanted', who: ['anyone'], calls: { session: 60, address: 30, seconds: 60 }, answers: { 200: O({ data: T('list', { of: { shape: 'Listing' } }) }) } },
    { method: 'GET', path: '/v1/wanted/two', area: 'wanted', who: ['anyone', 'session'], calls: { session: 60, address: 60, seconds: 60 }, answers: { 200: O({ data: { either: [{ shape: 'card' }, O({ over: T('yes or no') })] } }) } },
    { method: 'GET', path: '/v1/wanted/later', area: 'wanted', off: true, who: ['anyone'], calls: { session: 60, address: 60, seconds: 60 }, answers: { 200: O({}) } },
    { method: 'GET', path: '/v1/brands/:id', area: 'brands', who: ['anyone'], calls: { session: 60, address: 60, seconds: 60 }, answers: { 200: O({}) } },
  ],
};

test('each address says who calls it, how often, what goes in, what comes back and what is refused', async () => {
  const text = (await parts).made('wanted', BOOK);
  assert.match(text, /^### GET \/v1\/wanted \{#get-wanted\}$/m);
  assert.match(text, /^The cards\. With `jobId` and `guests\.v1`, signed as `dp1:` and no more\.\n\nNobody has to be signed in\. At most 60 calls a minute\.$/m);
  assert.match(text, /^\| `limit` \| number, 1 to 50, 20 if you leave it out \| \|$/m);
  assert.match(text, /^\| `columns\[\]\.type` \| `number` or `yes\\\|no` \| \|$/m);
  assert.match(text, /^\| `you` \| object, or `null` \| \|$/m);
  assert.match(text, /^\| `you\.ask` \| yes or no \| \|$/m);
  assert.match(text, /^\| `topic` \| text, at most 80 characters \| What it is about \|$/m);
  assert.match(text, /^\| `freshDays` \| number, or `null`\. You can leave it out \| \|$/m);
  assert.match(text, /At most 10 calls an hour\./);
  assert.match(text, /At most 60 calls a minute with a session, and 30 without\./);
  assert.match(text, /^\| `CARD_NOT_FOUND` \| 404 \| There is no such card\. \|$/m);
  assert.doesNotMatch(text, /UNAUTHORIZED|VALIDATION_ERROR/, 'those stand on the overview');
});

test('an answer that stood there already is named, a shape of another page is a link, and what isn\'t open is left out', async () => {
  const text = (await parts).made('wanted', BOOK);
  assert.match(text, /`201`: as in \[GET \/v1\/wanted\]\(#get-wanted\)\./);
  assert.match(text, /a list\. Each is a \[listing\]\(\/api\/public#services\)\./);
  assert.match(text, /`200`: as in \[GET \/v1\/wanted\]\(#get-wanted\)\.\n\nOr: Answer `200`, under `data`:\n\n.*\n.*\n\| `over` \| yes or no \| \|/);
  assert.match(text, /^Nobody has to be signed in\. Or somebody who is signed in, with/m);
  assert.doesNotMatch(text, /later|\/v1\/brands/);
});

test('the pages say what the list in the SDK says', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { PAGES, fileOf, pageWith } = await parts;
  for (const part of Object.keys(PAGES)) {
    const text = fs.readFileSync(fileOf(part), 'utf8');
    assert.equal(text, pageWith(part, text, rules('api.json')), `${PAGES[part].page}: run: npm run api`);
  }
});
