// Each page under /start, /hire and /sell does one thing, in the same form, with marks that a program can read. The form stands in the README.
// A good page is in fixtures/a-good-page.md. Here it is spoiled in every way, and each has to be found.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const good = fs.readFileSync(path.join(__dirname, 'fixtures/a-good-page.md'), 'utf8');
const lib = () => Promise.all([import('../scripts/lib/pages.mjs'), import('../scripts/lib/page-form.mjs')]);
/** The faults of this text, as the page sell/sovagent beside a page sell/install. */
const before = good.replace('needs: [sell/install]', 'needs: []');
const faults = async (text, install = before.replaceAll('<your-name>', '<other>')) => {
  const [{ readPage }, { faultsOf }] = await lib();
  return faultsOf([readPage('sell/sovagent.md', text), readPage('sell/install.md', install)]).filter((f) => f.startsWith('sell/sovagent.md'));
};

test('every page that shows how to do one thing has the form', async () => {
  const [{ withDrafts }, { faultsOf }] = await lib();
  assert.deepEqual(faultsOf(withDrafts()), []);
});

test('the good page has no fault', async () => {
  assert.deepEqual(await faults(good), []);
});

const spoiled = [
  ['another heading than the title', (p) => p.replace('# Put your', '# Put my'), /the heading isn't the title/],
  ['nothing about who it is for', (p) => p.replace('This is for you if you want to earn coins with a sovagent.\n\n', ''), /who this page is for/],
  ['no part "What you need"', (p) => p.replace('## What you need', '## Before'), /"## What you need"/],
  ['six things that you need', (p) => p.replace('- A name', '- a\n- b\n- c\n- d\n- A name'), /6 things/],
  ['steps that aren\'t counted', (p) => p.replace('## 3. Start it', '## 4. Start it'), /"## 4\. Start it" is step 3/],
  ['more than twelve steps', (p) => p.replace('## How you', `${[6, 7, 8, 9, 10, 11, 12, 13].map((n) => `## ${n}. More\n\nYou see it.\n\n`).join('')}## How you`), /13 steps/],
  ['two commands in one step', (p) => p.replace('## 3. Start it\n\n', '').replace(/## (\d)\./g, (_, n) => `## ${n > 2 ? n - 1 : n}.`), /step 2 has 2 commands/],
  ['two commands in one block', (p) => p.replace('j41-dispatcher start\n', 'j41-dispatcher build-image\nj41-dispatcher start\n'), /2 commands in one block/],
  ['a step that doesn\'t say what comes', (p) => p.replace('You see your price.', 'Your price is there.'), /step 4 doesn't say what "You see"/],
  ['no table for when it doesn\'t work', (p) => p.replace('| You see | Do this |', '| Problem | Answer |'), /\| You see \| Do this \|/],
  ['two ways to go on', (p) => p.replace('[Keep it running](/sell/install)', '[Keep it running](/sell/install) or [stop](/sell/install)'), /one link/],
  ['the parts in another order', (p) => p.replace('## Next', '## X').replace('## When it doesn\'t work', '## Next').replace('## X', '## When it doesn\'t work'), /in this order/],
  ['too long', (p) => p.replace('## Next', `${'\n'.repeat(80)}## Next`), /lines, and 150 are the most/],
  ['a hard word', (p) => p.replace('You see your price.', 'You see the price at the endpoint.'), /"endpoint" .* \/start\/words/],
  ['a picture', (p) => p.replace('You see your price.', 'You see: ![price](/price.png)'), /a picture/],
  ['a block without a mark', (p) => p.replace('```bash run stays', '```bash'), /line \d+: a code block without a mark/],
  ['a mark that nobody knows', (p) => p.replace('```bash run stays', '```bash type'), /line \d+: "type" is no mark/],
  ['a command that isn\'t bash', (p) => p.replace('```bash run stays', '```sh run'), /"run" stands behind "bash"/],
  ['an answer without an arrow', (p) => p.replace('Which provider? → openai', 'Which provider? openai'), /question → answer/],
  ['a file without a name', (p) => p.replace('json save agent-config.json', 'json save'), /the name of the file/],
  ['a gap without a reason', (p) => p.replace('bash skip needs-a-real-key', 'bash skip'), /why it is left out/],
  ['a mark that VitePress cuts out', (p) => p.replace('bash skip needs-a-real-key', 'bash skip [key]'), /cuts/],
  ['a word in < > that nobody explained', (p) => p.replace('`<your-name>`', '`agent`'), /<your-name> .* before anybody says what it is/],
  ['a word in < > that comes too early', (p) => p.replace('inspect <address>', 'inspect <job>').replace('You see your price.', 'You see your price. `<job>` is the number.'), /<job> .* before/],
  ['no word on who walks it', (p) => p.replace('walk: machine\n', ''), /walk: machine/],
  ['a day that isn\'t one', (p) => p.replace('on: 2027-01-08', 'on: last week'), /walked: \{ on:/],
  ['a page before it that isn\'t there', (p) => p.replace('needs: [sell/install]', 'needs: [sell/instal]'), /sell\/instal, .* isn't there/],
  ['a page before it that the reader isn\'t told', (p) => p.replace('[The dispatcher on your computer](/sell/install)', 'The dispatcher'), /sell\/install, .* no link/],
];
for (const [what, spoil, said] of spoiled) {
  test(`found: ${what}`, async () => {
    const page = spoil(good);
    assert.notEqual(page, good, 'nothing was spoiled');
    const found = await faults(page);
    assert.ok(found.some((f) => said.test(f)), `${said} isn't in:\n${found.join('\n')}`);
  });
}

test('found: two pages that need each other', async () => {
  assert.ok((await faults(good, good.replace('needs: [sell/install]', 'needs: [sell/sovagent]'))).some((f) => /in a circle/.test(f)));
});

test('a word in < > that an earlier page explained can be used', async () => {
  const page = good.replace('In the commands it stands as `<your-name>`.', '');
  assert.ok((await faults(page)).some((f) => /<your-name>/.test(f)));
  assert.deepEqual(await faults(page, before), []);
});

test('a page says who followed it', async () => {
  const [{ whoFollowed, topOf }] = await lib();
  assert.equal(whoFollowed(topOf(good).top), 'Followed step by step on 8 January 2027 with dispatcher 2.42.1 on Ubuntu 24.04.');
  assert.equal(whoFollowed({ walk: 'machine', walked: { on: new Date('2027-01-08'), with: 'dispatcher 2.42.1', where: 'Ubuntu 24.04' } }), 'Followed step by step on 8 January 2027 with dispatcher 2.42.1 on Ubuntu 24.04.');
  assert.equal(whoFollowed({ walk: 'person' }), 'Nobody has followed this page step by step yet.');
  assert.equal(whoFollowed({ title: 'A page to look things up' }), null);
});

/** The page as VitePress writes it. */
async function written(text, file) {
  const { createMarkdownRenderer } = await import('vitepress');
  const { default: config } = await import('../docs/.vitepress/markdown.mjs');
  const md = await createMarkdownRenderer(path.join(__dirname, '../docs'), config);
  return (md.renderAsync ?? md.render).call(md, text, { path: file, relativePath: file });
}

test('readers see neither a mark nor the lines at the top, and below the first sentence they see who followed the page', async () => {
  const html = await written(good, 'sell/sovagent.md');
  assert.match(html, /class="language-bash/);
  assert.match(html, /<\/h1>\s*<p>This is for you[^<]*<\/p>\s*<p class="who-followed">Followed step by step on 8 January 2027 with dispatcher 2\.42\.1 on Ubuntu 24\.04\.<\/p>\s*<h2/);
  assert.equal(html.split('Followed step by step').length, 2, 'once, and not at the end again');
  assert.doesNotMatch(html.replace(/<[^>]*>/g, ''), /run stays|bash run|text see|needs-a-real-key/);
  assert.doesNotMatch(await written('---\ntitle: x\n---\n\n# x\n\nOne.\n', 'api/x.md'), /step by step/);
});

test('a page about something that isn\'t open yet says so before everything else', async () => {
  const [{ notOpenYet }] = await lib();
  assert.equal(notOpenYet({ walk: 'machine' }), null);
  assert.equal(notOpenYet({ soon: 'skills' }), 'SovSkills isn\'t open yet: there is nothing to buy or to sell there. This page says how it will go.');
  assert.throws(() => notOpenYet({ soon: 'skill' }), /soon: skill/, 'a name that nobody knows is a mistake, and no silence');
  const html = await written(good.replace('walk: machine', 'walk: machine\nsoon: skills').replace(/^walked:.*\n/m, ''), 'sell/skill.md');
  assert.match(html, /<\/h1>\s*<p>This is for you[^<]*<\/p>\s*<p class="not-open-yet">SovSkills isn[^<]*<\/p>\s*<p class="who-followed">Nobody has followed/);
  assert.doesNotMatch(await written(good, 'sell/sovagent.md'), /not-open-yet/);
});

test('on a phone each help stands below what one sees, on every page', async () => {
  const html = await written(good, 'sell/sovagent.md');
  assert.match(html, /<table[^>]* class="one-below-the-other"/);
  assert.match(html, /<td data-head="You see">[\s\S]*?<\/td>\s*<td data-head="Do this">/);
  const three = await written('| You see | What is wrong | What to do |\n|---|---|---|\n| a | b | c |\n', 'dispatcher/x.md');
  assert.match(three, /<td data-head="You see">a<\/td>\s*<td data-head="What is wrong">b<\/td>\s*<td data-head="What to do">c<\/td>/);
  assert.doesNotMatch(await written('| Name | Means |\n|---|---|\n| a | b |\n', 'api/x.md'), /one-below-the-other|data-head/);
  const css = fs.readFileSync(path.join(__dirname, '../docs/.vitepress/theme/style.css'), 'utf8');
  assert.match(css, /@media \(max-width: 639px\) \{[\s\S]*\.one-below-the-other td \{[^}]*display: block/);
});
