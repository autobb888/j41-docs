// What is signed is said in one place: rules/texts.json of the SDK. The table on api/signed-forms.md is made from it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const forms = import('../scripts/forms.mjs');
const repos = import('../scripts/lib/repos.mjs');

const line = (id, more = {}) => ({ id, state: 'used', signedBy: 'buyer', what: `What ${id} is for.`, form: 'line', maxAge: { old: 600, ahead: 300 }, builder: 'b', ...more });
const BOOK = { texts: [line('J41-JOB'), line('J41-SLOW', { maxAge: { old: 86400, ahead: 300 } }), line('J41-ANY', { maxAge: null }), line('J41-LATE', { maxAge: { old: null, ahead: 300 } }),
  line('J41-GONE', { state: 'off' }), line('J41-USED|v:1'), line('a-json', { form: 'json' }), line('J41-A|b'), line('J41-B with a review')] };

test('the table has each text that is signed for a step, who signs it and how old it may be', async () => {
  const text = (await forms).made(BOOK);
  assert.match(text, /^\| `J41-JOB` \| buyer \| What J41-JOB is for\. \| 10 minutes \|$/m);
  assert.match(text, /^\| `J41-SLOW` \|.*\| 24 hours \|$/m);
  assert.match(text, /^\| `J41-ANY` \|.*\| any \|$/m);
  assert.match(text, /^\| `J41-LATE` \|.*\| any \|$/m);
});

test('what no hire uses, what isn\'t open yet, and what isn\'t a line, is left out', async () => {
  const text = (await forms).made(BOOK);
  for (const id of ['J41-GONE', 'J41-USED', 'a-json']) assert.ok(!text.includes(id), id);
});

test('a | in a name doesn\'t end the cell', async () => {
  assert.match((await forms).made(BOOK), /`J41-A\\\|b`/);
});

test('words behind a name aren\'t shown as a part of the text', async () => {
  assert.match((await forms).made(BOOK), /^\| `J41-B` with a review \|/m);
});

test('the page says what the rulebook in the SDK says', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { PAGE, pageWith } = await forms;
  const text = fs.readFileSync(PAGE, 'utf8');
  assert.equal(text, pageWith(text, rules('texts.json')), 'run: npm run forms');
});
