// A copy of locked keys opens only with master-key.json beside it. A page that says to save keys and doesn't name that file
// costs whoever follows it their identity, so each one names it.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const DOCS = path.join(__dirname, '../docs');
const SAVE = /back(ed)? (this |both )?up|save|only copy|safe place/i;
const LOCKED = /(?<![\w-])(keys\.json|seal-seed\.json)|sealed-hires\/`|agents\/<[a-z-]+>\/`/;
/** What is to be saved often stands a few lines above or below the sentence that says so. */
const NEAR = 4;
const pages = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('.md') && !f.includes('node_modules'));

test('a page that says to save locked files names master-key.json', () => {
  const telling = pages.filter((f) => fs.readFileSync(path.join(DOCS, f), 'utf8').split('\n').some((line, at, all) => SAVE.test(line) && LOCKED.test(all.slice(Math.max(0, at - NEAR), at + NEAR + 1).join('\n'))));
  assert.ok(telling.length > 3, 'the pages about saving keys were not found');
  assert.deepStrictEqual(telling.filter((f) => !fs.readFileSync(path.join(DOCS, f), 'utf8').includes('master-key.json')), []);
});

test('the backup page has the table row and both ways, and the pages that link there find it', () => {
  const page = fs.readFileSync(path.join(DOCS, 'deployment/backup.md'), 'utf8');
  assert.match(page, /^\|[^\n]*`~\/\.j41\/dispatcher\/master-key\.json`[^\n]*\| Critical \|/m);
  for (const id of ['sovagent-keys', 'sovagent-keys-back']) assert.ok(page.includes(`{#${id}}`), id);
});
