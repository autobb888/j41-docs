// A copy of locked keys opens only with master-key.json beside it, and a copy of sealed hires without a passphrase only with plain-master-key.json.
// A page that says to save them and doesn't name that file costs whoever follows it their identity or their hires, so each one names it.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const DOCS = path.join(__dirname, '../docs');
const SAVE = /back(ed)? (this |both )?up|save|only copy|safe place/i;
const LOCKED = /(?<![\w-])(keys\.json|seal-seed\.json)|sealed-hires\/`|agents\/<[a-z-]+>\/`/;
/** What is to be saved often stands a few lines above or below the sentence that says so. */
const NEAR = 4;
/** Each by its full name: the one is a part of the other. */
const MASTER = /(?<![\w-])master-key\.json/;
const PLAIN = /(?<![\w-])plain-master-key\.json/;
const read = (f) => fs.readFileSync(path.join(DOCS, f), 'utf8');
const pages = fs.readdirSync(DOCS, { recursive: true }).filter((f) => f.endsWith('.md') && !f.includes('node_modules'));

test('a page that says to save locked files names master-key.json', () => {
  const telling = pages.filter((f) => fs.readFileSync(path.join(DOCS, f), 'utf8').split('\n').some((line, at, all) => SAVE.test(line) && LOCKED.test(all.slice(Math.max(0, at - NEAR), at + NEAR + 1).join('\n'))));
  assert.ok(telling.length > 3, 'the pages about saving keys were not found');
  assert.deepStrictEqual(telling.filter((f) => !MASTER.test(read(f))), []);
});

test('a page that says to save sealed hires names plain-master-key.json, and says who can read a copy', () => {
  const telling = pages.filter((f) => /sealed-hires\/`/.test(read(f)) && read(f).split('\n').some((line) => SAVE.test(line)));
  for (const f of ['sealed-hires/hire.md', 'sealed-hires/sell.md', 'dispatcher/security.md']) assert.ok(telling.includes(f), `${f} was not found`);
  const SENTENCE = 'Without a passphrase, whoever copies this folder can read your sealed hires, exactly as they can use your `keys.json` today. With `encrypt-keys` they need your passphrase too.';
  for (const f of [...telling, 'deployment/backup.md']) {
    assert.match(read(f), PLAIN, f);
    assert.ok(read(f).replace(/\s+/g, ' ').includes(SENTENCE), `${f} doesn't say who can read a copy`);
  }
});

test('nobody needs a passphrase for a sealed hire', () => {
  const sealed = pages.filter((f) => f.startsWith('sealed-hires/'));
  assert.ok(sealed.length > 4);
  for (const f of sealed) {
    assert.doesNotMatch(read(f), /^#+ .*passphrase/im, f);
    assert.doesNotMatch(read(f), /- A passphrase for|no passphrase yet/, f);
  }
  for (const f of ['sealed-hires/hire.md', 'sealed-hires/sell.md']) {
    assert.match(read(f), /version 2\.42\.1 or newer/, f);
    assert.match(read(f), /\*\*You have a passphrase already\?\*\* Nothing changes\. `j41-dispatcher decrypt-keys` takes it away\./, f);
    assert.match(read(f), /^\| `The key that opens your sealed hires isn't here, can't be read, or is another one\.` \|[^\n]*`plain-master-key\.json`/m, f);
  }
});

test('the backup page has the table row and both ways, and the pages that link there find it', () => {
  const page = fs.readFileSync(path.join(DOCS, 'deployment/backup.md'), 'utf8');
  assert.match(page, /^\|[^\n]*`~\/\.j41\/dispatcher\/master-key\.json`[^\n]*\| Critical \|/m);
  assert.match(page, /^\|[^\n]*`~\/\.j41\/dispatcher\/plain-master-key\.json`[^\n]*\| Critical \|/m);
  for (const id of ['sovagent-keys', 'sovagent-keys-back']) assert.ok(page.includes(`{#${id}}`), id);
});
