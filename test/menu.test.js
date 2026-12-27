// The menu: five parts, each link goes to a page and a mark that are there, no page stands in it twice, and every page is in it or on the list
// of those that aren't. A page that isn't written yet lets the old one stand in its place.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const menu = import('../docs/.vitepress/menu.mjs');
const pages = import('../scripts/lib/pages.mjs');
const linksIn = (items) => items.flatMap((i) => [...(i.link ? [i.link] : []), ...linksIn(i.items ?? [])]);

test('five parts, in this order, at the top and at the side', async () => {
  const { nav, sidebar } = await menu;
  const parts = ['Start', 'Hire', 'Sell', 'Look it up', 'How it works'];
  assert.deepEqual(nav.map((n) => n.text), parts);
  assert.deepEqual(sidebar.map((n) => n.text), parts);
  assert.doesNotMatch(JSON.stringify([nav, sidebar]), /Getting Started|Jailbox/);
});

test('each link goes to a page and a mark that are there, and none stands there twice', async () => {
  const { nav, sidebar } = await menu;
  const { DOCS, marksOf } = await pages;
  for (const links of [linksIn(nav), linksIn(sidebar)]) {
    assert.equal(new Set(links).size, links.length, `twice: ${links.filter((l, i) => links.indexOf(l) !== i).join(', ')}`);
    for (const link of links) {
      const [address, mark] = link.split('#');
      const file = path.join(DOCS, `${address}.md`);
      assert.ok(fs.existsSync(file), `${link}: no such page`);
      if (mark) assert.ok(marksOf(fs.readFileSync(file, 'utf8')).includes(mark), `${link}: no such mark on the page`);
    }
  }
});

test('every page is in the menu, or on the list of those that are not', async () => {
  const { sidebar, NOT_IN_IT } = await menu;
  const { allPages, addressOf } = await pages;
  const inIt = new Set(linksIn(sidebar).filter((l) => !l.includes('#')));
  const missing = allPages().map((p) => addressOf(p.file)).filter((a) => a !== '/' && !inIt.has(a) && !NOT_IN_IT.includes(a));
  assert.deepEqual(missing, [], 'nobody finds these pages');
  for (const a of NOT_IN_IT) assert.ok(!inIt.has(a), `${a} is in the menu and on the list`);
});

test('a new page takes the place of the old one on the day when it is there', async () => {
  const { menuOf } = await menu;
  const at = (there) => linksIn(menuOf((a) => there.includes(a)).sidebar);
  assert.deepEqual(at(['/getting-started/sovagent-quickstart']), ['/getting-started/sovagent-quickstart']);
  assert.deepEqual(at(['/getting-started/sovagent-quickstart', '/sovagent-sdk/quickstart']), ['/sovagent-sdk/quickstart']);
  assert.deepEqual(at(['/platform/disputes']), ['/platform/disputes']);
  assert.deepEqual(at(['/platform/disputes', '/hire/not-right']), ['/hire/not-right', '/platform/disputes'], 'an old page that stays keeps a place of its own');
});
