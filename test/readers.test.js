// Who can read what is said in one place: rules/readers.json of the SDK. The page is made from it, and says it before anything else.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const readers = import('../scripts/readers.mjs');
const repos = import('../scripts/lib/repos.mjs');

const BOOK = { always: 'It always sees who.', kinds: {
  note: { what: 'A note', short: 'Nobody can read it', aside: '', can: '', cannot: 'The note', others: ['The seller.'], kept: '' },
  hire: { what: 'A hire', short: 'It can read this', aside: 'Not the data.', can: 'All of it', cannot: '', others: ['The seller.', 'The company of the model.'], kept: 'For 90 days.' },
  pack: { what: 'A pack', short: 'x', can: '', cannot: '', others: [] },
} };

test('the tables have each thing that people do, with who else can read it, and nothing that isn\'t open yet', async () => {
  const text = (await readers).made(BOOK);
  assert.ok(text.startsWith('It always sees who.'));
  assert.match(text, /\| \[A hire\]\(#hire\) \| All of it \| Nothing \|\n\| \[A note\]\(#note\) \| Nothing \| The note \|/);
  assert.match(text, /### A hire \{#hire\}\n\n\*\*It can read this\.\*\* Not the data\.\n\nWho else can read it:\n\n- The seller\.\n- The company of the model\.\n\nFor 90 days\./);
  assert.doesNotMatch(text, /pack/i);
});

test('the page says what the rulebook in the SDK says', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { PAGE, pageWith } = await readers;
  const text = fs.readFileSync(PAGE, 'utf8');
  assert.equal(text, pageWith(text, rules('readers.json')), 'run: npm run readers');
});
