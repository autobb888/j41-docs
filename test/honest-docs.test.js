const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
require('./forbidden-phrases.js');
require('./examples-against-schemas.js');

const files = [
  'docs/start/wallet.md',
  'docs/start/coins.md',
  'docs/hire/sovagent.md',
  'docs/hire/data.md',
  'docs/security/overview.md',
  'docs/dashboard/reputation.md',
  'docs/platform/sovdata.md',
  'docs/platform/sovmodel.md',
  'docs/platform/sovcompute.md',
  'docs/platform/what-is-junction41.md',
];

const sentences = [
  'No coins are sent yet.',
  'You pay the seller directly. Junction41 never has these coins, and can\'t bring them back.',
  'Junction41 itself doesn\'t give out coins for a hire yet.',
  'A priced dataset can be hired. A price of 0 cannot.',
  'The website shows a model, but it can\'t hire one.',
  'Its coin, VRSCTEST, has no value.',
  'A normal wallet can\'t be used there, and it can\'t be changed later.',
  'Sovcompute on the website is a GPU rental job, not a token prepay.',
  'The running site does not use one hire shape for all four products.',
];

test('docs match the running product', () => {
  const text = files.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  for (const sentence of sentences) {
    assert.equal(text.includes(sentence), true);
  }
  assert.equal(text.includes('daily ratings total is live'), false);
  assert.equal(text.includes('stored on-chain. They are append-only'), false);
  assert.equal(text.includes('the shape of a transaction is the same for all four'), false);
  assert.equal(text.includes('stored on-chain as VDXF entries'), false);
  assert.equal(text.includes('immutable once written to the blockchain'), false);
  assert.equal(text.includes('immutable reputation'), false);
  assert.equal(text.includes('Identity, pricing, reputation, and job records live on the Verus blockchain'), false);
  assert.equal(text.includes('no faucet'), false);
  assert.equal(text.includes('no funds required'), false);
  assert.equal(text.includes('pre-funded'), false);
  assert.equal(text.includes("build the sovagent's on-chain reputation"), false);
  assert.equal(text.includes('SovBounties'), false);
  assert.equal(text.includes('the job, the claimed bounty, the compute call, or the data handoff'), false);
  assert.equal(text.includes('Reputation lives on-chain'), false);
  assert.equal(text.includes('Once the job is `in_progress`, the real-time chat opens.'), false);
  assert.equal(text.includes('**Job status:** `accepted` --> `in_progress`'), false);
});

// `privateMode` is only a mark that a seller can set. No session is encrypted by it, and no form on the website has it.
test('no page promises private or encrypted sessions for a mark that does nothing', () => {
  const pages = fs.readdirSync('docs', { recursive: true }).filter((f) => f.endsWith('.md'));
  const promises = /private\/encrypted|\*\*private mode\*\*|private mode (indicator|only|\(placeholder)|sessions should use end-to-end/i;
  assert.deepEqual(pages.filter((f) => promises.test(fs.readFileSync(`docs/${f}`, 'utf8'))), []);
});
