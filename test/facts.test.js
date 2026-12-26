// The numbers: facts.json has each one once. The table on platform/numbers.md is made from it, a page that names one says the same, and the code of
// our other repos has it too (left out where they don't lie beside this one).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const facts = import('../scripts/facts.mjs');
const pages = import('../scripts/lib/pages.mjs');

test('every number has a name of its own, a value, a unit and words', async () => {
  const { factsOf } = await facts;
  const seen = new Set();
  for (const f of factsOf()) {
    assert.ok(!seen.has(f.id), `${f.id} is there twice`);
    seen.add(f.id);
    assert.ok(Number.isFinite(f.value) && f.value > 0 && f.unit && f.what, `${f.id} isn't complete`);
  }
});

test('the table on platform/numbers.md is the one that npm run facts writes', async () => {
  const { NUMBERS, pageWith } = await facts;
  assert.ok(fs.existsSync(NUMBERS), 'docs/platform/numbers.md is not there');
  const text = fs.readFileSync(NUMBERS, 'utf8');
  assert.equal(text, pageWith(text), 'run: npm run facts');
});

test('a page that names one of the numbers says the same', async () => {
  const { factsOf, SAID } = await facts;
  const { allPages, DOCS } = await pages;
  const value = new Map(factsOf().map((f) => [f.id, f.value]));
  const texts = allPages().map((p) => [p.file ?? p, fs.readFileSync(path.join(DOCS, p.file ?? p), 'utf8').replace(/\s+/g, ' ')]);
  const wrong = [];
  for (const [id, ways] of Object.entries(SAID)) {
    assert.ok(value.has(id), `SAID has ${id}, facts.json doesn't`);
    for (const way of ways) {
      let found = 0;
      for (const [file, text] of texts) {
        for (const m of text.matchAll(way)) {
          found += 1;
          if (Number(m[1].replaceAll(',', '')) !== value.get(id)) wrong.push(`${file}: "${m[0]}", but ${id} is ${value.get(id)}`);
        }
      }
      if (!found) wrong.push(`no page says ${id} this way any more: ${way}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('the code has the same numbers', async (t) => {
  const { againstCode } = await facts;
  const { repo, repoNames } = await import('../scripts/lib/repos.mjs');
  const gone = ['server', 'sdk', 'dispatcher'].filter((n) => !repo(n));
  if (gone.length) return t.skip(`not beside this repo: ${gone.join(', ')}`);
  assert.ok(repoNames);
  assert.deepEqual(againstCode().wrong, []);
});
