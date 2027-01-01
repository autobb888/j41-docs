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
  const text = (await readers).made(BOOK, false);
  assert.ok(text.startsWith('It always sees who.'));
  assert.match(text, /\| \[A note\]\(#note\) \| Nothing \| The note \|\n\| \[A hire\]\(#hire\) \| All of it \| Nothing \|/);
  assert.match(text, /### A hire \{#hire\}\n\n\*\*It can read this\.\*\* Not the data\.\n\nWho else can read it:\n\n- The seller\.\n- The company of the model\.\n\nFor 90 days\./);
  assert.doesNotMatch(text, /pack/i);
  assert.ok(text.indexOf('### A hire ') > text.indexOf('### A note '), 'a readable hire can\'t be ordered any more, so it comes last');
});

test('who sells has a part of their own: the seller\'s sentences where there are some, and the rest as the buyer reads it', async () => {
  const { made } = await readers;
  const kinds = { 'sealed-data': { what: 'Buying data', short: 'Not your order', aside: 'For the buyer.', can: 'The size', cannot: 'The data', others: ['The seller.'], kept: 'For 7 days.' }, ...BOOK.kinds };
  const text = made({ ...BOOK, kinds, sellers: { 'sealed-data': { what: 'Selling data', aside: 'For the seller.', others: ['The buyer.'] } } }, true);
  assert.match(text, /\| \[Buying data\]\(#sealed-data\) \| The size \| The data \|\n\| \[Selling data\]\(#sell-data\) \| The size \| The data \|/);
  assert.match(text, /### Selling data \{#sell-data\}\n\n\*\*Not your order\.\*\* For the seller\.\n\nWho else can read it:\n\n- The buyer\.\n\nFor 7 days\./);
  assert.match(text, /### Buying data \{#sealed-data\}\n\n\*\*Not your order\.\*\* For the buyer\./);
  assert.doesNotMatch(made({ ...BOOK, kinds }, true), /sell-data/, 'a rulebook from before has no part for who sells');
});

test('a sovagent that somebody runs for its owner: the sentence before the hire, who reads it, and whether it is open', async () => {
  const { made } = await readers;
  const book = { ...BOOK, hosted: { aside: '{host} runs it for {owner}.', other: '{host}, on their computer.' } };
  const [now, later] = [made(book, true), made(book, false)];
  for (const text of [now, later]) {
    assert.match(text, /\n### Hiring a sovagent that somebody runs for its owner \{#hosted\}\n/);
    assert.match(text, /everybody reads: "HOST runs it for OWNER\."/);
    assert.match(text, /\n- HOST, on their computer\.\n/);
    assert.match(text, /The owner can't read it\..*It doesn't tell them who the buyers are, [^\n]* But the chain is public/);
  }
  assert.match(later, /\]\(#hosted\)\. Not open yet \|/);
  assert.match(later, /This isn't open yet/);
  assert.doesNotMatch(now, /open yet/);
  assert.doesNotMatch(made(BOOK, true), /hosted/);
});

test('a hire whose buyer allows helpers: they stand beside whoever reads the hire itself, and what the website asks for is said too', async () => {
  const { made } = await readers;
  const text = made({ ...BOOK, helpers: { hires: ['hire'], other: 'Helpers, each its part.' } }, true);
  assert.match(text, /\| \[A sealed hire in which you allow helpers\]\(#helpers\) \| As in the hire itself\. [^|]+ \| As in the hire itself \|/);
  assert.match(text, /\n### A sealed hire in which you allow helpers \{#helpers\}\n/);
  assert.match(text, /\n- Whoever can read the hire without them\.\n- Helpers, each its part\.\n/);
  assert.match(text, /asks Junction41 whether there is a warning about a helper that the seller's program names\. So Junction41 can see that the helper works on your hire/);
  assert.doesNotMatch(made(BOOK, true), /helper/i, 'a rulebook from before there were helpers says nothing of them');
});

test('the page says what the rulebook in the SDK says', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { PAGE, pageWith } = await readers;
  const text = fs.readFileSync(PAGE, 'utf8');
  assert.equal(text, pageWith(text, rules('readers.json')), 'run: npm run readers');
});
